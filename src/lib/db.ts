import { neon } from '@neondatabase/serverless';

const connectionString = "postgresql://neondb_owner:npg_eAQ5NmP9JxRh@ep-wispy-mode-anturx1z.c-6.us-east-1.aws.neon.tech/neondb?sslmode=require";

export const sql = neon(connectionString);

export const initDb = async () => {
  try {
    await sql`
      CREATE TABLE IF NOT EXISTS agreements (
        id TEXT PRIMARY KEY,
        data JSONB NOT NULL,
        created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
      )
    `;
    
    // Check if we need to seed
    const result = await sql`SELECT COUNT(*) FROM agreements`;
    const count = parseInt(result[0].count);
    
    if (count === 0) {
      const seedData = [
        {
          id: crypto.randomUUID(),
          partnerOrganization: "NASA",
          hostOrganization: "Orbital Dynamics",
          dataType: "Artemis Telemetry Stream",
          startDate: "2024-01-01",
          endDate: "2026-12-31",
          reviewDate: "2024-12-01",
          status: "Active",
          sensitivity: "Critical",
          riskScore: 15,
          sustainabilityScore: 92,
          isDebrisMitigation: true,
          assetMassKg: 1250,
          hasDecommissioningPlan: true,
          history: [{ id: crypto.randomUUID(), timestamp: new Date().toISOString(), action: 'Created', details: 'Initial uplink established for lunar mission support.' }],
          linkedHardware: [{ id: crypto.randomUUID(), name: "Deep Space Transponder X1", type: "Sensor", serialNumber: "NASA-DS-001", eolDate: "2027-01-01", disposalStatus: "In Use" }],
          complianceChecklist: []
        },
        {
          id: crypto.randomUUID(),
          partnerOrganization: "ESA",
          hostOrganization: "Orbital Dynamics",
          dataType: "Copernicus Earth Observation",
          startDate: "2023-05-15",
          endDate: "2024-05-15",
          reviewDate: "2024-02-15",
          status: "Active",
          sensitivity: "High",
          riskScore: 45,
          sustainabilityScore: 85,
          isDebrisMitigation: true,
          assetMassKg: 2300,
          hasDecommissioningPlan: true,
          history: [{ id: crypto.randomUUID(), timestamp: new Date().toISOString(), action: 'Created', details: 'Environmental monitoring data sharing protocol active.' }],
          linkedHardware: [],
          complianceChecklist: []
        },
        {
          id: crypto.randomUUID(),
          partnerOrganization: "JAXA",
          hostOrganization: "Orbital Dynamics",
          dataType: "H3 Propulsion Metrics",
          startDate: "2024-02-01",
          endDate: "2027-02-01",
          reviewDate: "2025-02-01",
          status: "Active",
          sensitivity: "Medium",
          riskScore: 20,
          sustainabilityScore: 78,
          isDebrisMitigation: false,
          assetMassKg: 450,
          hasDecommissioningPlan: true,
          history: [{ id: crypto.randomUUID(), timestamp: new Date().toISOString(), action: 'Created', details: 'Propulsion system telemetry sharing initiated.' }],
          linkedHardware: [],
          complianceChecklist: []
        }
      ];

      for (const item of seedData) {
        await sql`INSERT INTO agreements (id, data) VALUES (${item.id}, ${JSON.stringify(item)})`;
      }
      console.log("Database seeded with sample agreements.");
    }
    
    console.log("Database schema verified.");
  } catch (error) {
    console.error("Failed to initialize database:", error);
  }
};