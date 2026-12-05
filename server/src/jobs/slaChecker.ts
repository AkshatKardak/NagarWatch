import Complaint from "../models/Complaint";
import Notification from "../models/Notification";
import { checkAndEscalate } from "../services/slaService";

export async function runSLACheck(now: Date = new Date()): Promise<void> {
  try {
    const overdueComplaints = await Complaint.find({
      status: {
        $nin: [
          "resolved",
          "verified_resolved",
          "rejected",
          "awaiting_citizen_verification",
          "resolution_submitted",
        ],
      },
      "sla.paused": { $ne: true },
      "sla.deadline": { $lte: now },
      "sla.breached": false,
    });

    console.log(`[SLAChecker] Checking ${overdueComplaints.length} overdue complaints`);

    for (const complaint of overdueComplaints) {
      await checkAndEscalate(complaint._id.toString(), now);
    }
  } catch (error) {
    console.error("[SLAChecker] Error executing SLA check:", error);
  }
}

export function startSLAChecker(intervalMs = 60000): NodeJS.Timeout {
  console.log("⏱️ SLA Checker job started");
  return setInterval(runSLACheck, intervalMs);
}

export default { runSLACheck, startSLAChecker };
