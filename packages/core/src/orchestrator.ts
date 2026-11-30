import { ReviewActionSchema, type ReviewAction } from "./types.js";
import { evaluateAction } from "./policy-engine.js";
import { DeterministicCoach, type LLMProvider } from "./llm.js";
export class ReconOrchestrator {
 constructor(private readonly coach:LLMProvider=new DeterministicCoach()){}
 async reviewAction(raw:unknown){
  const input:ReviewAction=ReviewActionSchema.parse(raw), evaluation=evaluateAction(input);
  let coaching=evaluation.explanation;
  try{coaching=await this.coach.explain(input,evaluation);}catch{coaching=evaluation.explanation;}
  return {...evaluation,coaching};
 }
}
