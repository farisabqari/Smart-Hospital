using Microsoft.EntityFrameworkCore;
using SmartHospitalAPI.Models;

namespace SmartHospitalAPI.Data;

public static class DbSeeder
{
    public static async Task SeedAsync(AppDbContext context)
    {
        if (!await context.Roles.AnyAsync())
        {
            var now = new DateTime(2025, 1, 1, 0, 0, 0, DateTimeKind.Utc);

            var roles = new List<Role>
            {
                new() { Id = 1, Name = "Admin", Description = "Full system access" },
                new() { Id = 2, Name = "Doctor", Description = "Medical staff access" },
                new() { Id = 3, Name = "Receptionist", Description = "Front desk access" }
            };
            context.Roles.AddRange(roles);
            await context.SaveChangesAsync();

            var departments = new List<Department>
            {
                new() { Id = 1, Name = "Cardiology", Description = "Heart and cardiovascular system diagnosis and treatment", Location = "Building A, 2nd Floor", Icon = "Heart", CreatedAt = now },
                new() { Id = 2, Name = "Neurology", Description = "Brain, spinal cord and nervous system disorders", Location = "Building A, 3rd Floor", Icon = "Brain", CreatedAt = now },
                new() { Id = 3, Name = "Pediatrics", Description = "Medical care for infants, children and adolescents", Location = "Building B, 1st Floor", Icon = "Baby", CreatedAt = now },
                new() { Id = 4, Name = "Orthopedics", Description = "Musculoskeletal system and spine conditions", Location = "Building B, 2nd Floor", Icon = "Bone", CreatedAt = now },
                new() { Id = 5, Name = "Radiology", Description = "Medical imaging and diagnostic radiology", Location = "Building A, 1st Floor", Icon = "Scan", CreatedAt = now }
            };
            context.Departments.AddRange(departments);

            var doctors = new List<Doctor>
            {
                new() { Id = 1, FirstName = "Sarah", LastName = "Chen", Specialization = "Cardiology", Phone = "+1-555-1001", Email = "sarah.chen@hospital.com", DepartmentId = 1, IsAvailable = true, CreatedAt = now },
                new() { Id = 2, FirstName = "James", LastName = "Wilson", Specialization = "Neurology", Phone = "+1-555-1002", Email = "james.wilson@hospital.com", DepartmentId = 2, IsAvailable = true, CreatedAt = now },
                new() { Id = 3, FirstName = "Emily", LastName = "Rodriguez", Specialization = "Pediatrics", Phone = "+1-555-1003", Email = "emily.rodriguez@hospital.com", DepartmentId = 3, IsAvailable = true, CreatedAt = now },
                new() { Id = 4, FirstName = "Michael", LastName = "Park", Specialization = "Orthopedics", Phone = "+1-555-1004", Email = "michael.park@hospital.com", DepartmentId = 4, IsAvailable = false, CreatedAt = now },
                new() { Id = 5, FirstName = "Lisa", LastName = "Thompson", Specialization = "Radiology", Phone = "+1-555-1005", Email = "lisa.thompson@hospital.com", DepartmentId = 5, IsAvailable = true, CreatedAt = now }
            };
            context.Doctors.AddRange(doctors);

            var users = new List<User>
            {
                new() { Id = 1, Username = "admin", PasswordHash = BCrypt.Net.BCrypt.HashPassword("Admin@123"), FullName = "System Administrator", Email = "admin@hospital.com", RoleId = 1, CreatedAt = now },
                new() { Id = 2, Username = "sarah.chen", PasswordHash = BCrypt.Net.BCrypt.HashPassword("Doctor@123"), FullName = "Dr. Sarah Chen", Email = "sarah.chen@hospital.com", RoleId = 2, CreatedAt = now },
                new() { Id = 3, Username = "james.wilson", PasswordHash = BCrypt.Net.BCrypt.HashPassword("Doctor@123"), FullName = "Dr. James Wilson", Email = "james.wilson@hospital.com", RoleId = 2, CreatedAt = now },
                new() { Id = 4, Username = "reception", PasswordHash = BCrypt.Net.BCrypt.HashPassword("Rec@123"), FullName = "Anna Martinez", Email = "anna.martinez@hospital.com", RoleId = 3, CreatedAt = now }
            };
            context.Users.AddRange(users);

            var patients = new List<Patient>
            {
                new() { Id = 1, FirstName = "John", LastName = "Smith", DateOfBirth = new DateTime(1985, 3, 15, 0, 0, 0, DateTimeKind.Utc), Gender = "Male", Phone = "+1-555-0101", Email = "john.smith@email.com", Address = "123 Main St, New York, NY", BloodType = "A+", Allergies = "Penicillin", CreatedAt = now },
                new() { Id = 2, FirstName = "Maria", LastName = "Garcia", DateOfBirth = new DateTime(1990, 7, 22, 0, 0, 0, DateTimeKind.Utc), Gender = "Female", Phone = "+1-555-0102", Email = "maria.garcia@email.com", Address = "456 Oak Ave, Los Angeles, CA", BloodType = "O+", Allergies = "Sulfa", CreatedAt = now },
                new() { Id = 3, FirstName = "Robert", LastName = "Johnson", DateOfBirth = new DateTime(1972, 11, 8, 0, 0, 0, DateTimeKind.Utc), Gender = "Male", Phone = "+1-555-0103", Email = "robert.johnson@email.com", Address = "789 Pine Rd, Chicago, IL", BloodType = "B+", Allergies = "None", CreatedAt = now },
                new() { Id = 4, FirstName = "Emily", LastName = "Brown", DateOfBirth = new DateTime(2000, 1, 30, 0, 0, 0, DateTimeKind.Utc), Gender = "Female", Phone = "+1-555-0104", Email = "emily.brown@email.com", Address = "321 Elm St, Houston, TX", BloodType = "AB+", Allergies = "Latex", CreatedAt = now },
                new() { Id = 5, FirstName = "David", LastName = "Lee", DateOfBirth = new DateTime(1965, 9, 12, 0, 0, 0, DateTimeKind.Utc), Gender = "Male", Phone = "+1-555-0105", Email = "david.lee@email.com", Address = "654 Maple Dr, Phoenix, AZ", BloodType = "A-", Allergies = "Aspirin", CreatedAt = now },
                new() { Id = 6, FirstName = "Lisa", LastName = "Anderson", DateOfBirth = new DateTime(1995, 4, 18, 0, 0, 0, DateTimeKind.Utc), Gender = "Female", Phone = "+1-555-0106", Email = "lisa.anderson@email.com", Address = "987 Cedar Ln, Philadelphia, PA", BloodType = "O-", Allergies = "None", CreatedAt = now },
                new() { Id = 7, FirstName = "Michael", LastName = "Taylor", DateOfBirth = new DateTime(1982, 6, 25, 0, 0, 0, DateTimeKind.Utc), Gender = "Male", Phone = "+1-555-0107", Email = "michael.taylor@email.com", Address = "147 Birch Ct, San Antonio, TX", BloodType = "B-", Allergies = "Ibuprofen", CreatedAt = now },
                new() { Id = 8, FirstName = "Jennifer", LastName = "Wilson", DateOfBirth = new DateTime(1978, 12, 3, 0, 0, 0, DateTimeKind.Utc), Gender = "Female", Phone = "+1-555-0108", Email = "jennifer.wilson@email.com", Address = "258 Walnut Ave, San Diego, CA", BloodType = "AB-", Allergies = "Codeine", CreatedAt = now },
                new() { Id = 9, FirstName = "Christopher", LastName = "Davis", DateOfBirth = new DateTime(1992, 8, 14, 0, 0, 0, DateTimeKind.Utc), Gender = "Male", Phone = "+1-555-0109", Email = "christopher.davis@email.com", Address = "369 Spruce Way, Dallas, TX", BloodType = "A+", Allergies = "Peanuts", CreatedAt = now },
                new() { Id = 10, FirstName = "Amanda", LastName = "Martinez", DateOfBirth = new DateTime(1988, 5, 20, 0, 0, 0, DateTimeKind.Utc), Gender = "Female", Phone = "+1-555-0110", Email = "amanda.martinez@email.com", Address = "741 Cherry Blvd, Miami, FL", BloodType = "O+", Allergies = "Sulfa", CreatedAt = now }
            };
            context.Patients.AddRange(patients);

            var today = new DateTime(2025, 1, 15, 0, 0, 0, DateTimeKind.Utc);
            var yesterday = new DateTime(2025, 1, 14, 0, 0, 0, DateTimeKind.Utc);

            var appointments = new List<Appointment>
            {
                new() { Id = 1, PatientId = 1, DoctorId = 1, AppointmentDate = yesterday, StartTime = "09:00", EndTime = "09:30", Status = "Completed", Reason = "Chest pain follow-up", Notes = "Patient recovering well", CreatedAt = now },
                new() { Id = 2, PatientId = 2, DoctorId = 2, AppointmentDate = yesterday, StartTime = "10:00", EndTime = "10:30", Status = "Completed", Reason = "Chronic headaches", Notes = "MRI scheduled", CreatedAt = now },
                new() { Id = 3, PatientId = 3, DoctorId = 4, AppointmentDate = yesterday, StartTime = "11:00", EndTime = "11:30", Status = "Cancelled", Reason = "Back pain consultation", Notes = "Patient cancelled", CreatedAt = now },
                new() { Id = 4, PatientId = 4, DoctorId = 3, AppointmentDate = today, StartTime = "09:00", EndTime = "09:30", Status = "Scheduled", Reason = "Annual checkup", Notes = "", CreatedAt = now },
                new() { Id = 5, PatientId = 5, DoctorId = 1, AppointmentDate = today, StartTime = "10:00", EndTime = "10:30", Status = "Scheduled", Reason = "Heart palpitations", Notes = "ECG required", CreatedAt = now },
                new() { Id = 6, PatientId = 6, DoctorId = 3, AppointmentDate = today, StartTime = "11:00", EndTime = "11:30", Status = "Scheduled", Reason = "Prenatal visit", Notes = "", CreatedAt = now },
                new() { Id = 7, PatientId = 7, DoctorId = 4, AppointmentDate = today, StartTime = "14:00", EndTime = "14:30", Status = "Scheduled", Reason = "Joint pain", Notes = "X-ray may be needed", CreatedAt = now },
                new() { Id = 8, PatientId = 8, DoctorId = 2, AppointmentDate = today, StartTime = "15:00", EndTime = "15:30", Status = "Scheduled", Reason = "Allergy symptoms", Notes = "", CreatedAt = now },
                new() { Id = 9, PatientId = 9, DoctorId = 2, AppointmentDate = today.AddDays(1), StartTime = "09:00", EndTime = "09:30", Status = "Scheduled", Reason = "Migraine treatment", Notes = "", CreatedAt = now },
                new() { Id = 10, PatientId = 10, DoctorId = 5, AppointmentDate = today.AddDays(1), StartTime = "10:00", EndTime = "10:30", Status = "Scheduled", Reason = "General checkup", Notes = "", CreatedAt = now },
                new() { Id = 11, PatientId = 1, DoctorId = 1, AppointmentDate = today.AddDays(2), StartTime = "09:00", EndTime = "09:30", Status = "Scheduled", Reason = "Follow-up", Notes = "", CreatedAt = now },
                new() { Id = 12, PatientId = 3, DoctorId = 4, AppointmentDate = today.AddDays(3), StartTime = "11:00", EndTime = "11:30", Status = "Scheduled", Reason = "Rescheduled back pain", Notes = "", CreatedAt = now },
                new() { Id = 13, PatientId = 2, DoctorId = 2, AppointmentDate = today, StartTime = "16:00", EndTime = "16:30", Status = "Scheduled", Reason = "MRI results", Notes = "", CreatedAt = now },
                new() { Id = 14, PatientId = 5, DoctorId = 1, AppointmentDate = today.AddDays(1), StartTime = "14:00", EndTime = "14:30", Status = "Scheduled", Reason = "Stress test", Notes = "", CreatedAt = now },
                new() { Id = 15, PatientId = 7, DoctorId = 4, AppointmentDate = yesterday, StartTime = "09:00", EndTime = "09:30", Status = "NoShow", Reason = "Initial consultation", Notes = "", CreatedAt = now }
            };
            context.Appointments.AddRange(appointments);

            var queueEntries = new List<QueueEntry>
            {
                new() { Id = 1, PatientId = 4, DoctorId = 3, DepartmentId = 3, QueueNumber = 1, Status = "InProgress", CreatedAt = today.AddHours(8).AddMinutes(45) },
                new() { Id = 2, PatientId = 5, DoctorId = 1, DepartmentId = 1, QueueNumber = 2, Status = "Waiting", CreatedAt = today.AddHours(8).AddMinutes(50) },
                new() { Id = 3, PatientId = 6, DoctorId = 3, DepartmentId = 3, QueueNumber = 3, Status = "Waiting", CreatedAt = today.AddHours(8).AddMinutes(55) },
                new() { Id = 4, PatientId = 7, DoctorId = 4, DepartmentId = 4, QueueNumber = 4, Status = "Waiting", CreatedAt = today.AddHours(9) },
                new() { Id = 5, PatientId = 8, DoctorId = 2, DepartmentId = 2, QueueNumber = 5, Status = "Waiting", CreatedAt = today.AddHours(9).AddMinutes(5) }
            };
            context.QueueEntries.AddRange(queueEntries);

            var activityLogs = new List<ActivityLog>
            {
                new() { Id = 1, UserId = 1, UserName = "System Administrator", Action = "Login", EntityType = "User", EntityId = 1, Details = "Admin logged in", Timestamp = now },
                new() { Id = 2, UserId = 4, UserName = "Anna Martinez", Action = "Create", EntityType = "Patient", EntityId = 10, Details = "Registered new patient: Amanda Martinez", Timestamp = now.AddHours(1) },
                new() { Id = 3, UserId = 4, UserName = "Anna Martinez", Action = "Create", EntityType = "Appointment", EntityId = 5, Details = "Booked appointment for David Lee with Dr. Sarah Chen", Timestamp = now.AddHours(2) },
                new() { Id = 4, UserId = 1, UserName = "System Administrator", Action = "Update", EntityType = "Doctor", EntityId = 4, Details = "Updated Dr. Michael Park availability", Timestamp = now.AddHours(3) }
            };
            context.ActivityLogs.AddRange(activityLogs);

            var medicalRecords = new List<MedicalRecord>
            {
                new() { Id = 1, PatientId = 1, DoctorId = 1, AppointmentId = 1, Diagnosis = "Mild hypertension", Prescription = "Lisinopril 10mg daily", Notes = "Patient advised to reduce sodium intake", RecordDate = yesterday, CreatedAt = now },
                new() { Id = 2, PatientId = 2, DoctorId = 2, AppointmentId = 2, Diagnosis = "Tension headaches", Prescription = "Ibuprofen 400mg as needed", Notes = "MRI scheduled to rule out other causes", RecordDate = yesterday, CreatedAt = now }
            };
            context.MedicalRecords.AddRange(medicalRecords);

            var notifications = new List<Notification>
            {
                new() { Id = 1, UserId = 1, Title = "New Patient Registered", Message = "Amanda Martinez has been registered as a new patient", Type = "Info", IsRead = false, CreatedAt = now.AddHours(1) },
                new() { Id = 2, UserId = 2, Title = "New Appointment", Message = "You have a new appointment with David Lee at 10:00 AM", Type = "Info", IsRead = false, CreatedAt = now.AddHours(2) },
                new() { Id = 3, UserId = 1, Title = "Queue Alert", Message = "5 patients waiting in queue", Type = "Warning", IsRead = false, CreatedAt = today.AddHours(9) }
            };
            context.Notifications.AddRange(notifications);
        }

        // Always seed permissions if missing (handles DB updates)
        if (!await context.Permissions.AnyAsync())
        {
            var permissions = new List<Permission>
            {
                new() { Id = 1, Name = "CanManageDoctors", Description = "Create, update, delete doctors", Group = "Staff" },
                new() { Id = 2, Name = "CanManagePatients", Description = "Create, update, delete patients", Group = "Patients" },
                new() { Id = 3, Name = "CanEditAppointments", Description = "Modify appointment details", Group = "Appointments" },
                new() { Id = 4, Name = "CanDeleteAppointments", Description = "Remove appointments", Group = "Appointments" },
                new() { Id = 5, Name = "CanViewReports", Description = "Access analytics reports", Group = "Reports" },
                new() { Id = 6, Name = "CanManageBilling", Description = "Create and update invoices", Group = "Billing" },
                new() { Id = 7, Name = "CanManageQueue", Description = "Manage patient queue", Group = "Queue" },
                new() { Id = 8, Name = "CanManageSettings", Description = "Update hospital settings", Group = "Admin" },
                new() { Id = 9, Name = "CanManageEMR", Description = "Access electronic medical records", Group = "Medical" },
                new() { Id = 10, Name = "CanManagePrescriptions", Description = "Create and manage prescriptions", Group = "Medical" },
                new() { Id = 11, Name = "CanManageBeds", Description = "Manage bed assignments", Group = "Facilities" },
                new() { Id = 12, Name = "CanManageEmergency", Description = "Manage emergency cases", Group = "Emergency" }
            };
            context.Permissions.AddRange(permissions);
        }

        // Always seed role-permissions if missing
        if (!await context.RolePermissions.AnyAsync())
        {
            var rolePermissions = new List<RolePermission>
            {
                new() { RoleId = 1, PermissionId = 1, IsGranted = true },
                new() { RoleId = 1, PermissionId = 2, IsGranted = true },
                new() { RoleId = 1, PermissionId = 3, IsGranted = true },
                new() { RoleId = 1, PermissionId = 4, IsGranted = true },
                new() { RoleId = 1, PermissionId = 5, IsGranted = true },
                new() { RoleId = 1, PermissionId = 6, IsGranted = true },
                new() { RoleId = 1, PermissionId = 7, IsGranted = true },
                new() { RoleId = 1, PermissionId = 8, IsGranted = true },
                new() { RoleId = 1, PermissionId = 9, IsGranted = true },
                new() { RoleId = 1, PermissionId = 10, IsGranted = true },
                new() { RoleId = 1, PermissionId = 11, IsGranted = true },
                new() { RoleId = 1, PermissionId = 12, IsGranted = true },
                new() { RoleId = 2, PermissionId = 2, IsGranted = true },
                new() { RoleId = 2, PermissionId = 3, IsGranted = true },
                new() { RoleId = 2, PermissionId = 5, IsGranted = true },
                new() { RoleId = 2, PermissionId = 7, IsGranted = true },
                new() { RoleId = 2, PermissionId = 9, IsGranted = true },
                new() { RoleId = 2, PermissionId = 10, IsGranted = true },
                new() { RoleId = 2, PermissionId = 12, IsGranted = true },
                new() { RoleId = 3, PermissionId = 2, IsGranted = true },
                new() { RoleId = 3, PermissionId = 3, IsGranted = true },
                new() { RoleId = 3, PermissionId = 6, IsGranted = true },
                new() { RoleId = 3, PermissionId = 7, IsGranted = true },
                new() { RoleId = 3, PermissionId = 11, IsGranted = true },
                new() { RoleId = 3, PermissionId = 12, IsGranted = true }
            };
            context.RolePermissions.AddRange(rolePermissions);
        }

        await context.SaveChangesAsync();
    }
}
