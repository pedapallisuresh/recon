import { z } from "zod";
export const ReviewActionSchema=z.object({
 employee:z.string().min(1),intent:z.string().min(1),
 action:z.enum(["deploy_to_production","merge_to_main","run_migration","access_sensitive_data","other"]),
 environment:z.enum(["production","staging","development"]).optional(),
 day:z.enum(["Monday","Tuesday","Wednesday","Thursday","Friday","Saturday","Sunday"]).optional(),
 ciStatus:z.enum(["passed","failed","unknown"]).optional(),
 approvalStatus:z.enum(["verified","missing","unknown"]).optional()
});
export type ReviewAction=z.infer<typeof ReviewActionSchema>;
export type Decision="ALLOW"|"WARN"|"BLOCK"|"REQUIRE_APPROVAL";
export interface PolicyEvidence{policyId:string;title:string;version:number;source:string;excerpt:string;}
export interface Evaluation{decision:Decision;severity:"low"|"medium"|"high";summary:string;explanation:string;missingRequirements:string[];questions:string[];recommendedNextStep:string;evidence:PolicyEvidence[];evaluatedAt:string;}
