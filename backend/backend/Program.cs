using Microsoft.AspNetCore.Builder;
using Microsoft.Extensions.DependencyInjection;
using System;
using System.Linq;

var builder = WebApplication.CreateBuilder(args);

builder.Services.AddCors(options =>
    options.AddDefaultPolicy(p =>
        p.AllowAnyOrigin().AllowAnyMethod().AllowAnyHeader()));

var app = builder.Build();
app.UseCors();
app.UseDefaultFiles();
app.UseStaticFiles();

using (var db = new InstrumentDb())
    db.Database.EnsureCreated();

var instrument = new SimulatedInstrument();

Console.WriteLine("  +------------------------------------------+");
Console.WriteLine("  |  EEVT002 Backend Running                 |");
Console.WriteLine("  |  API:  http://localhost:5000             |");
Console.WriteLine("  |  Database: instrument.db                 |");
Console.WriteLine("  |  Press Ctrl+C to stop                    |");
Console.WriteLine("  +------------------------------------------+");

app.MapGet("/api/connect", () =>
{
    instrument.Write("*RST");
    instrument.Write("*CLS");
    return Results.Json(new {
        success  = true,
        identity = instrument.Query("*IDN?"),
        protocol = "VXI-11 Simulated",
        address  = "TCPIP::192.168.1.100::INST0::INSTR"
    });
});

app.MapGet("/api/measure", () =>
{
    var reading = new Reading {
        Timestamp   = DateTime.Now,
        DcVoltage   = Parse(instrument.Query("MEAS:VOLT:DC?")),
        AcVoltage   = Parse(instrument.Query("MEAS:VOLT:AC?")),
        DcCurrent   = Parse(instrument.Query("MEAS:CURR:DC?")),
        Resistance  = Parse(instrument.Query("MEAS:RES?")),
        Frequency   = Parse(instrument.Query("MEAS:FREQ?")),
        Temperature = Parse(instrument.Query("MEAS:TEMP?"))
    };

    using (var db = new InstrumentDb())
    {
        db.Readings.Add(reading);
        db.SaveChanges();
    }

    return Results.Json(new {
        dcVoltage   = reading.DcVoltage,
        acVoltage   = reading.AcVoltage,
        dcCurrent   = reading.DcCurrent,
        resistance  = reading.Resistance,
        frequency   = reading.Frequency,
        temperature = reading.Temperature,
        timestamp   = reading.Timestamp.ToString("HH:mm:ss.fff")
    });
});

app.MapPost("/api/command", (CommandRequest req) =>
{
    string cmd     = req.command.Trim().ToUpper();
    bool   isQuery = cmd.EndsWith("?");
    string resp;
    if (isQuery)
        resp = instrument.Query(cmd);
    else
    {
        instrument.Write(cmd);
        resp = "Command sent successfully";
    }
    return Results.Json(new { success = true, command = cmd, response = resp, isQuery });
});

app.MapGet("/api/status", () =>
    Results.Json(new {
        connected  = true,
        errorQueue = instrument.Query("SYST:ERR?"),
        time       = DateTime.Now.ToString("HH:mm:ss")
    }));

app.MapGet("/api/history", () =>
{
    using var db = new InstrumentDb();
    var history = db.Readings
        .OrderByDescending(r => r.Timestamp)
        .Take(100)
        .ToList();
    return Results.Json(history);
});

app.Run("http://0.0.0.0:5000");

static double Parse(string raw) =>
    double.TryParse(raw.Trim(),
        System.Globalization.NumberStyles.Float,
        System.Globalization.CultureInfo.InvariantCulture,
        out double v) ? Math.Round(v, 6) : 0.0;

record CommandRequest(string command);