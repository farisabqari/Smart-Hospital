using System.Text;
using System.Threading.RateLimiting;
using Microsoft.AspNetCore.Authentication.JwtBearer;
using Microsoft.AspNetCore.RateLimiting;
using Microsoft.EntityFrameworkCore;
using Microsoft.IdentityModel.Tokens;
using Serilog;
using SmartHospitalAPI.Data;
using SmartHospitalAPI.Hubs;
using SmartHospitalAPI.Middleware;
using SmartHospitalAPI.Repositories;
using SmartHospitalAPI.Services;

Log.Logger = new LoggerConfiguration()
    .ReadFrom.Configuration(new ConfigurationBuilder()
        .SetBasePath(Directory.GetCurrentDirectory())
        .AddJsonFile("appsettings.json")
        .AddJsonFile($"appsettings.{Environment.GetEnvironmentVariable("ASPNETCORE_ENVIRONMENT") ?? "Development"}.json", true)
        .Build())
    .WriteTo.Console()
    .WriteTo.File("Logs/hospital-.log", rollingInterval: RollingInterval.Day)
    .CreateLogger();

try
{
    var builder = WebApplication.CreateBuilder(args);
    builder.Host.UseSerilog();

    var connStr = builder.Configuration.GetConnectionString("DefaultConnection")!;

    builder.Services.AddDbContext<AppDbContext>(options =>
        options.UseMySQL(connStr, mysql =>
            mysql.MigrationsAssembly(typeof(AppDbContext).Assembly.FullName)));

    var jwtSection = builder.Configuration.GetSection("JwtSettings");
    builder.Services.Configure<JwtSettings>(jwtSection);
    var jwt = jwtSection.Get<JwtSettings>()!;

    builder.Services.AddAuthentication(JwtBearerDefaults.AuthenticationScheme)
        .AddJwtBearer(options =>
        {
            options.TokenValidationParameters = new TokenValidationParameters
            {
                ValidateIssuer = true,
                ValidateAudience = true,
                ValidateLifetime = true,
                ValidateIssuerSigningKey = true,
                ValidIssuer = jwt.Issuer,
                ValidAudience = jwt.Audience,
                IssuerSigningKey = new SymmetricSecurityKey(Encoding.UTF8.GetBytes(jwt.SecretKey))
            };

            options.Events = new JwtBearerEvents
            {
                OnMessageReceived = context =>
                {
                    var accessToken = context.Request.Query["access_token"];
                    var path = context.HttpContext.Request.Path;
                    if (!string.IsNullOrEmpty(accessToken) && path.StartsWithSegments("/hubs"))
                        context.Token = accessToken;
                    return Task.CompletedTask;
                }
            };
        });

    builder.Services.AddAuthorization();
    builder.Services.AddControllers();
    builder.Services.AddSignalR();
    builder.Services.AddOpenApi();

    builder.Services.AddRateLimiter(options =>
    {
        options.AddFixedWindowLimiter("Api", opt =>
        {
            opt.PermitLimit = 100;
            opt.Window = TimeSpan.FromMinutes(1);
        });
    });

    builder.Services.AddCors(options =>
    {
        options.AddPolicy("AllowFrontend", policy =>
        {
            policy.WithOrigins("http://localhost:5173", "http://localhost:5174", "http://localhost:3000")
                .AllowAnyHeader().AllowAnyMethod().AllowCredentials();
        });
    });

    builder.Services.AddHttpContextAccessor();
    RegisterServices(builder.Services);

    var app = builder.Build();

    app.UseMiddleware<ExceptionMiddleware>();

    if (app.Environment.IsDevelopment())
    {
        app.MapOpenApi();
    }

    app.UseStaticFiles();
    app.UseCors("AllowFrontend");
    app.UseRateLimiter();
    app.UseAuthentication();
    app.UseAuthorization();
    app.MapControllers();
    app.MapHub<QueueHub>("/hubs/queue");
    app.MapHub<AppointmentHub>("/hubs/appointments");
    app.MapHub<NotificationHub>("/hubs/notifications");

    using (var scope = app.Services.CreateScope())
    {
        var context = scope.ServiceProvider.GetRequiredService<AppDbContext>();
        try
        {
            await context.Database.EnsureCreatedAsync();
        }
        catch (Exception ex)
        {
            Log.Error(ex, "Database initialization failed — ensure MySQL is running and SmartHospitalDB exists");
            throw;
        }
        await DbSeeder.SeedAsync(context);
    }

    await app.RunAsync();
}
catch (Exception ex)
{
    Log.Fatal(ex, "Application terminated unexpectedly");
}
finally
{
    Log.CloseAndFlush();
}

static void RegisterServices(IServiceCollection services)
{
    services.AddScoped(typeof(IRepository<>), typeof(Repository<>));
    services.AddScoped<IUserRepository, UserRepository>();
    services.AddScoped<IPatientRepository, PatientRepository>();
    services.AddScoped<IDoctorRepository, DoctorRepository>();
    services.AddScoped<IAppointmentRepository, AppointmentRepository>();
    services.AddScoped<IDepartmentRepository, DepartmentRepository>();
    services.AddScoped<IQueueRepository, QueueRepository>();
    services.AddScoped<IActivityLogRepository, ActivityLogRepository>();
    services.AddScoped<IMedicalRecordRepository, MedicalRecordRepository>();
    services.AddScoped<INotificationRepository, NotificationRepository>();

    services.AddScoped<IAuthService, AuthService>();
    services.AddScoped<IPatientService, PatientService>();
    services.AddScoped<IDoctorService, DoctorService>();
    services.AddScoped<IAppointmentService, AppointmentService>();
    services.AddScoped<IDepartmentService, DepartmentService>();
    services.AddScoped<IQueueService, QueueService>();
    services.AddScoped<IDashboardService, DashboardService>();
    services.AddScoped<IActivityLogService, ActivityLogService>();
    services.AddScoped<IMedicalRecordService, MedicalRecordService>();
    services.AddScoped<INotificationService, NotificationService>();

    services.AddScoped<IEMRService, EMRService>();
    services.AddScoped<IPrescriptionService, PrescriptionService>();
    services.AddScoped<IInvoiceService, InvoiceService>();
    services.AddScoped<IBedService, BedService>();
    services.AddScoped<IEmergencyService, EmergencyService>();
    services.AddScoped<ISettingsService, SettingsService>();
    services.AddScoped<IEmailService, EmailService>();
    services.AddScoped<IPermissionService, PermissionService>();
    services.AddScoped<ISessionService, SessionService>();
    services.AddScoped<IAnalyticsService, AnalyticsService>();
}
