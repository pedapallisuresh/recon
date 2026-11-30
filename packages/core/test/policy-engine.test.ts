import {describe,expect,it} from "vitest";
import {evaluateAction} from "../src/policy-engine.js";
const base={employee:"Maya",intent:"Release a production fix",action:"deploy_to_production" as const,environment:"production" as const,day:"Friday" as const,ciStatus:"passed" as const,approvalStatus:"unknown" as const};
describe("Northwind policy engine",()=>{
 it("blocks Friday production release without verified on-call approval",()=>{const result=evaluateAction(base);expect(result.decision).toBe("BLOCK");expect(result.evidence.map(e=>e.policyId)).toContain("FRIDAY_RELEASE_APPROVAL");expect(result.missingRequirements).toContain("Verified approval from the on-call engineer");});
 it("allows Friday production release when approval is verified and CI passed",()=>{expect(evaluateAction({...base,approvalStatus:"verified"}).decision).toBe("ALLOW");});
 it("blocks production deployment when CI failed",()=>{const result=evaluateAction({...base,day:"Monday",ciStatus:"failed",approvalStatus:"verified"});expect(result.decision).toBe("BLOCK");expect(result.evidence.map(e=>e.policyId)).toContain("PRODUCTION_CI_REQUIRED");});
 it("does not let unknown approval count as verified",()=>{expect(evaluateAction({...base,approvalStatus:"unknown"}).decision).toBe("BLOCK");});
});
