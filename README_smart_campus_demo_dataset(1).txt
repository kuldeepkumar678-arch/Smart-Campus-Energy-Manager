SMART CAMPUS ENERGY MANAGER — DEMONSTRATION DATASET

STATUS: SYNTHETIC DEMONSTRATION DATA. NOT REAL CAMPUS MEASUREMENTS.

Scope and assumptions:
- One illustrative medium-sized academic block.
- 12 classrooms and 2 computer labs (assumed).
- 30 kWp rooftop solar system (assumed).
- 14 consecutive example dates beginning 2026-01-05.
- Hourly energy values are kWh for each one-hour interval.

Column meanings:
- occupancy_percent_est: assumed occupancy estimate, not measured attendance.
- temperature_C_est: illustrative temperature profile, not a weather-station record.
- solar_irradiance_W_m2_est: illustrative daylight curve, not measured irradiance.
- demand_kWh_per_hour_synthetic: synthetic hourly building electricity demand.
- solar_generation_kWh_per_hour_synthetic: synthetic solar generation estimate.
- grid_import_kWh_per_hour_calculated: max(demand - solar_generation, 0), assuming solar can serve the building in the same hour and no battery.
- surplus_solar_kWh_per_hour_calculated: max(solar_generation - demand, 0), assuming no battery or export constraint.
- data_status: explicit synthetic-data label.

Limitations:
- These values are invented for software demonstration and must not be presented as actual campus data.
- Solar generation is a simplified illustrative estimate using a 30 kWp system and assumed performance factor.
- No battery, inverter clipping, shading, export limits, time-of-use tariff, or detailed weather forecast is modelled.
- For real deployment, replace synthetic fields with meter readings, inverter data, occupancy data, and local weather observations.

Suggested use:
- Use earlier dates as historical input and later dates as test data.
- Predict future demand using only earlier observations.
- Compare predictions against held-out synthetic demand to calculate MAE.
- Never use future actual values as prediction inputs.