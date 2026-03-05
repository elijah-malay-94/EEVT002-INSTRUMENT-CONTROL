using System;
using System.Collections.Generic;
public class SimulatedInstrument
{
    private Random       _rng        = new Random();
    private string       _mode       = "VOLT:DC";
    private List<string> _errorQueue = new List<string>();

    public void Write(string command)
    {
        command = command.Trim().ToUpper();
        if      (command == "*RST")                  { _mode = "VOLT:DC"; _errorQueue.Clear(); }
        else if (command == "*CLS")                  { _errorQueue.Clear(); }
        else if (command.StartsWith("CONF:VOLT:DC")) { _mode = "VOLT:DC"; }
        else if (command.StartsWith("CONF:VOLT:AC")) { _mode = "VOLT:AC"; }
        else if (command.StartsWith("CONF:CURR:DC")) { _mode = "CURR:DC"; }
        else if (command.StartsWith("CONF:RES"))     { _mode = "RES"; }
        else if (!command.EndsWith("?"))
            _errorQueue.Add("-113,\"Undefined header; " + command + "\"");
    }

    public string Query(string command)
    {
        command = command.Trim().ToUpper();
        switch (command)
        {
            case "*IDN?":         return "Keysight Technologies,34461A,MY12345678,A.02.14";
            case "*OPC?":         return "1";
            case "*STB?":         return "0";
            case "MEAS:VOLT:DC?": return Fmt(5.0    + Noise(0.012));
            case "MEAS:VOLT:AC?": return Fmt(119.97 + Noise(0.2));
            case "MEAS:CURR:DC?": return Fmt(0.5    + Noise(0.002));
            case "MEAS:CURR:AC?": return Fmt(0.498  + Noise(0.002));
            case "MEAS:RES?":     return Fmt(1000.0 + Noise(2.0));
            case "MEAS:FRES?":    return Fmt(1000.0 + Noise(0.5));
            case "MEAS:FREQ?":    return Fmt(60.0   + Noise(0.005));
            case "MEAS:TEMP?":    return Fmt(23.5   + Noise(0.3));
            case "MEAS:DIOD?":    return Fmt(0.62   + Noise(0.02));
            case "SYST:ERR?":
                if (_errorQueue.Count == 0) return "+0,\"No error\"";
                string err = _errorQueue[0];
                _errorQueue.RemoveAt(0);
                return err;
            default:
                _errorQueue.Add("-113,\"Undefined header; " + command + "\"");
                return "+0.00000000E+00";
        }
    }

    private double Noise(double range) => (_rng.NextDouble() - 0.5) * range;

    private string Fmt(double v) =>
        v.ToString("+0.00000000E+00;-0.00000000E+00");
}