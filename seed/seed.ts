import { seedFromCli } from "../server/src/seeds/demoComplaints.seed";

seedFromCli()
  .then(() => {
    process.exit(0);
  })
  .catch((err) => {
    console.error("Failed to seed NagarWatch demo data:", err);
    process.exit(1);
  });
