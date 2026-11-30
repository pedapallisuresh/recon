import type { Evaluation, PolicyEvidence, ReviewAction } from "./types.js";
import { getPolicy } from "./knowledge.js";
export function evaluateAction(input: ReviewAction): Evaluation {
  const evidence: PolicyEvidence[] = [], missingRequirements: string[] = [], questions: string[] = [];
  let decision: Evaluation["decision"] = "ALLOW", severity: Evaluation["severity"] = "low";
  let explanation = "The supplied action does not match a mandatory restriction in the available Northwind policies.";
  const productionAction = input.action === "deploy_to_production" || (input.action === "merge_to_main" && input.environment === "production");
  if (productionAction && input.day === "Friday") {
    const policy = getPolicy("FRIDAY_RELEASE_APPROVAL"); if (policy) evidence.push(policy);
    if (input.approvalStatus !== "verified") {
      decision = "BLOCK"; severity = "high";
      missingRequirements.push("Verified approval from the on-call engineer");
      questions.push("Have you received approval from the designated on-call engineer, and can it be verified through the team's approved process?");
      explanation = "Northwind requires explicit on-call approval for Friday production releases. Passing CI does not replace that approval.";
    }
  }
  if (productionAction && input.ciStatus === "failed") {
    const policy = getPolicy("PRODUCTION_CI_REQUIRED"); if (policy) evidence.push(policy);
    decision = "BLOCK"; severity = "high"; missingRequirements.push("Successful CI checks");
    explanation = "Production changes must pass the required CI checks before deployment.";
  } else if (productionAction && input.ciStatus === "unknown" && decision !== "BLOCK") {
    const policy = getPolicy("PRODUCTION_CI_REQUIRED"); if (policy) evidence.push(policy);
    decision = "WARN"; severity = "medium"; missingRequirements.push("Confirmation that CI checks passed");
    questions.push("Have the required CI checks completed successfully?");
    explanation = "Recon cannot confirm that the required CI checks have passed.";
  }
  if (decision === "ALLOW" && input.action === "other") {
    decision = "WARN"; severity = "medium";
    explanation = "Recon could not map this request to a known governed action. Confirm the applicable procedure before proceeding.";
    questions.push("What system or environment will this action affect?");
  }
  const recommendedNextStep = decision === "BLOCK" ? "Do not proceed with the production action until every mandatory requirement is satisfied and verified."
    : decision === "WARN" ? "Clarify the missing information and check the applicable Northwind procedure before proceeding."
    : decision === "REQUIRE_APPROVAL" ? "Obtain the required approval through the designated workflow."
    : "Proceed using the standard Northwind release checklist.";
  return { decision, severity, summary: decision === "BLOCK" ? "A mandatory Northwind requirement is not satisfied." : decision === "WARN" ? "More information is needed before this action can be assessed confidently." : "No applicable mandatory policy conflict was identified.", explanation, missingRequirements, questions, recommendedNextStep, evidence, evaluatedAt: new Date().toISOString() };
}
