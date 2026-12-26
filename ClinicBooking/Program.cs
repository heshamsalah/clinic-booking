using System.Text.Json.Serialization;
using ClinicBooking;
using ClinicBooking.Appointments;
using ClinicBooking.Data;
using ClinicBooking.Doctors;
using ClinicBooking.Patients;
using Microsoft.Data.Sqlite;
using Microsoft.EntityFrameworkCore;

var builder = WebApplication.CreateBuilder(args);

var connectionString = builder.Configuration.GetConnectionString("DefaultConnection");

using var keepAliveConnection = new SqliteConnection(connectionString);
keepAliveConnection.Open();

// Add services to the container.
builder.Services.AddDbContext<ClinicBookingDbContext>(options =>
    options.UseSqlite(connectionString));
builder.Services.AddControllers().ConfigureApiBehaviorOptions(options =>
{
    var createResponse = options.InvalidModelStateResponseFactory;
    options.InvalidModelStateResponseFactory = context =>
    {
        InvalidJsonErrors.Replace(context.ModelState);
        return createResponse(context);
    };
});
builder.Services.AddProblemDetails();
builder.Services.AddSingleton(TimeProvider.System);
builder.Services.AddScoped<DoctorService>();
builder.Services.AddScoped<PatientService>();
builder.Services.AddScoped<BookingService>();

// Learn more about configuring OpenAPI at https://aka.ms/aspnet/openapi
builder.Services.AddOpenApi();
builder.Services.ConfigureHttpJsonOptions(options =>
    options.SerializerOptions.NumberHandling = JsonNumberHandling.Strict);

var app = builder.Build();

using (var scope = app.Services.CreateScope())
{
    var db = scope.ServiceProvider.GetRequiredService<ClinicBookingDbContext>();
    db.Database.EnsureCreated();
}

app.UseExceptionHandler();

// Configure the HTTP request pipeline.
if (app.Environment.IsDevelopment())
{
    app.MapOpenApi();
    app.UseSwaggerUI(options => options.SwaggerEndpoint("/openapi/v1.json", "ClinicBooking v1"));
}

app.UseHttpsRedirection();

app.MapControllers();

app.Run();
