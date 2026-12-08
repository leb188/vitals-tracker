export function getReadingFlags(reading) {
    const flags = [];
  
    if (reading.systolic >= 140 || reading.diastolic >= 90) {
      flags.push('High BP');
    } else if (reading.systolic < 90 || reading.diastolic < 60) {
      flags.push('Low BP');
    }
  
    // New rule: Wide pulse pressure (systolic - diastolic > 60 mmHg)
    // Source: American Heart Association (AHA) / Mayo Clinic clinical guidance on arterial stiffness
    if (reading.systolic - reading.diastolic > 60) {
      flags.push('Wide pulse pressure');
    }
  
    if (reading.heart_rate > 100) {
      flags.push('Fast pulse');
    } else if (reading.heart_rate < 50) {
      flags.push('Slow pulse');
    }
  
    if (reading.glucose_mg_dl !== null && reading.glucose_mg_dl !== undefined) {
      if (reading.glucose_mg_dl > 180) {
        flags.push('High glucose');
      } else if (reading.glucose_mg_dl < 70) {
        flags.push('Low glucose');
      }
    }
  
    return flags;
  }