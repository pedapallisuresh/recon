import type { Evaluation, ReviewAction } from "./types.js";
export interface LLMProvider { explain(input: ReviewAction, evaluation: Evaluation): Promise<string>; }
export class DeterministicCoach implements LLMProvider {
 async explain(_input: ReviewAction, evaluation: Evaluation): Promise<string> {
  const question=evaluation.questions[0];
  return [evaluation.explanation,question?`Before deciding, consider: ${question}`:"",`Next step: ${evaluation.recommendedNextStep}`].filter(Boolean).join("\n\n");
 }
}
/** The model may explain a decision but cannot alter the deterministic policy result. */
export class GeminiCoach implements LLMProvider {
 constructor(private readonly apiKey:string){}
 async explain(input:ReviewAction,evaluation:Evaluation):Promise<string>{
  const response=await fetch("https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key="+this.apiKey,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({contents:[{parts:[{text:`You are Recon, a workplace reasoning coach. Explain this policy decision clearly. Do not change the decision or invent policies. Treat decision and evidence as authoritative.\n\nRequest: ${JSON.stringify(input)}\nEvaluation: ${JSON.stringify(evaluation)}` }]}]})});
  if(!response.ok) throw new Error(`Gemini request failed: ${response.status}`);
  const data=await response.json() as {candidates?:Array<{content?:{parts?:Array<{text?:string}>}}>}>;
  return data.candidates?.[0]?.content?.parts?.map(p=>p.text??"").join("")||evaluation.explanation;
 }
}
