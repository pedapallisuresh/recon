import type { PolicyEvidence } from "./types.js";
const policies:PolicyEvidence[]=[
 {policyId:"FRIDAY_RELEASE_APPROVAL",title:"Friday Production Release Policy",version:1,source:"knowledge/policies/release-policy.md",excerpt:"All production releases performed on Friday require explicit approval from the on-call engineer. A successful CI pipeline does not replace this approval."},
 {policyId:"PRODUCTION_CI_REQUIRED",title:"Production CI Requirement",version:1,source:"knowledge/policies/release-policy.md",excerpt:"Production changes must pass the required CI checks before deployment."},
 {policyId:"PRODUCTION_REVIEW_REQUIRED",title:"Production Code Review Requirement",version:1,source:"knowledge/policies/code-review-policy.md",excerpt:"Production-bound changes require an approved code review before deployment."}
];
export function searchKnowledge(query:string):PolicyEvidence[]{
 const terms=query.toLowerCase().split(/[^a-z0-9_]+/).filter(Boolean);
 return policies.map(p=>({p,score:terms.reduce((n,t)=>n+(`${p.policyId} ${p.title} ${p.excerpt}`.toLowerCase().includes(t)?1:0),0)})).filter(x=>x.score>0).sort((a,b)=>b.score-a.score).map(x=>x.p);
}
export function getPolicy(policyId:string):PolicyEvidence|undefined{return policies.find(p=>p.policyId===policyId);}
