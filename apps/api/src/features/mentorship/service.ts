import {mentorApplicationSchema,mentorshipRequestSchema,type MentorApplicationInput,type MentorshipRequestInput} from "@get-connected/shared/schemas";
import type {MentorshipType} from "./repository";
export class MentorshipService{
 parseInput(type:MentorshipType,raw:unknown):{input:MentorApplicationInput|MentorshipRequestInput}|{error:string}{
  const parsed=type==="mentor_application"?mentorApplicationSchema.safeParse(raw):mentorshipRequestSchema.safeParse(raw);
  if(!parsed.success)return {error:"Please check the required details, focus areas and consent before submitting."};
  return {input:parsed.data};
 }
}