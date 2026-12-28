
import mongoose from "mongoose";
import Company from "../models/tenantModel.js";

const theme = (primary, primaryDark, background, text, muted) => ({
  primary,
  primaryDark,
  background,
  card: "#ffffff",
  text,
  muted
});

const COMPANIES = [
  [
    "Nexora Technologies",
    "nexora",
    "Engineering what comes next",
    "Software and cloud products for growing businesses.",
    theme("#2563eb", "#1e3a8a", "#eff6ff", "#0f172a", "#64748b")
  ],
  [
    "CloudSphere Solutions",
    "cloudsphere",
    "Your business, in the cloud",
    "Cloud migration, hosting and managed services.",
    theme("#0e7490", "#164e63", "#ecfeff", "#083344", "#4b6b75")
  ],
  [
    "MediCore Healthcare",
    "medicore",
    "Care powered by technology",
    "Digital systems for hospitals and care teams.",
    theme("#047857", "#064e3b", "#ecfdf5", "#052e16", "#4b7a5c")
  ]
];

export async function connectDB() {
  await mongoose.connect(process.env.MONGO_URL);

  console.log("MongoDB Connected:", mongoose.connection.name);

  for (const [name, subdomain, tagline, description, t] of COMPANIES) {
    const result = await Company.updateOne(
      { subdomain },
      {
        $setOnInsert: {
          name,
          subdomain,
          tagline,
          description,
          logo: name[0],
          theme: t
        }
      },
      { upsert: true }
    );

    console.log(`Company: ${name}`, result);
  }

  console.log("Company initialization completed!");
}
