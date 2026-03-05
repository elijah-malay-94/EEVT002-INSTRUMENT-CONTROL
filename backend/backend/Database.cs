using Microsoft.EntityFrameworkCore;
using System;

public class Reading
{
    public int      Id          { get; set; }
    public DateTime Timestamp   { get; set; }
    public double   DcVoltage   { get; set; }
    public double   AcVoltage   { get; set; }
    public double   DcCurrent   { get; set; }
    public double   Resistance  { get; set; }
    public double   Frequency   { get; set; }
    public double   Temperature { get; set; }
}

public class InstrumentDb : DbContext
{
    public DbSet<Reading> Readings { get; set; }

    protected override void OnConfiguring(DbContextOptionsBuilder options)
        => options.UseSqlite("Data Source=instrument.db");
}