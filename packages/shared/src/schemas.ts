import { z } from "zod";
export const slugSchema=z.string().trim().min(1).max(100).regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/);
export const contentStatusSchema=z.enum(["draft","review","published","archived"]);
export const contentTypeSchema=z.enum(["page","story","program","event"]);
export const contentInputSchema=z.object({type:contentTypeSchema.default("story"),title:z.string().trim().min(1).max(180),slug:slugSchema,summary:z.string().trim().max(500).optional(),body:z.string().max(200000).optional(),metadata:z.record(z.string(),z.string().trim().max(1000)).optional(),status:contentStatusSchema.default("draft")});
export type ContentInput=z.infer<typeof contentInputSchema>;
export const opportunityTypeSchema=z.enum(["scholarship","internship","job","fellowship","grant","competition","training","other"]);
export const opportunityStatusSchema=z.enum(["draft","published","archived"]);
const validDateOnly=(value:string)=>{
  if(!/^\d{4}-\d{2}-\d{2}$/.test(value))return false;
  const parsed=new Date(value+"T00:00:00.000Z");
  return Number.isFinite(parsed.getTime())&&parsed.toISOString().slice(0,10)===value;
};
export const opportunityInputSchema=z.object({
 title:z.string().trim().min(4).max(180),
 slug:slugSchema,
 summary:z.string().trim().min(1).max(500),
 description:z.string().trim().min(1).max(12000),
 category:z.string().trim().min(2).max(80),
 country:z.string().trim().min(2).max(100),
 educationLevel:z.string().trim().min(2).max(120),
 opportunityType:opportunityTypeSchema,
 deadline:z.string().refine(validDateOnly,"Deadline must be a valid YYYY-MM-DD date"),
 eligibility:z.string().trim().min(1).max(5000),
 requirements:z.array(z.string().trim().min(1).max(500)).max(25),
 instructions:z.string().trim().min(1).max(6000),
 applicationUrl:z.union([z.string().trim().url().max(2000),z.literal("")]).optional(),
 status:opportunityStatusSchema.default("draft")
});
export type OpportunityInput=z.infer<typeof opportunityInputSchema>;

export const communityInterestSchema=z.enum(["career-development","mentorship","leadership","entrepreneurship","skills-development","digital-development","youth-civic-engagement","women-empowerment","volunteering","other"]);
export const communityRegistrationSchema=z.object({
 name:z.string().trim().min(2).max(120),
 email:z.string().trim().email().max(254).transform(value=>value.toLowerCase()),
 country:z.string().trim().min(2).max(100),
 interests:z.array(communityInterestSchema).min(1).max(8).refine(values=>new Set(values).size===values.length,"Choose each interest only once"),
 background:z.string().trim().min(2).max(2000),
 consent:z.literal(true)
});
export type CommunityRegistrationInput=z.infer<typeof communityRegistrationSchema>;
export const communityRegistrationStatusSchema=z.enum(["new","reviewed","archived"]);

export const mentorshipFocusSchema=z.enum(["career-guidance","entrepreneurship","leadership","personal-branding","digital-skills","education","civic-engagement","women-empowerment","other"]);
const mentorshipCommon=z.object({
 name:z.string().trim().min(2).max(120),
 email:z.string().trim().email().max(254).transform(value=>value.toLowerCase()),
 country:z.string().trim().min(2).max(100),
 background:z.string().trim().min(2).max(2000),
 consent:z.literal(true)
});
export const mentorApplicationSchema=mentorshipCommon.extend({
 expertise:z.array(mentorshipFocusSchema).min(1).max(8).refine(values=>new Set(values).size===values.length),
 yearsExperience:z.number().int().min(1).max(60),
 motivation:z.string().trim().min(20).max(3000)
});
export const mentorshipRequestSchema=mentorshipCommon.extend({
 interests:z.array(mentorshipFocusSchema).min(1).max(8).refine(values=>new Set(values).size===values.length),
 goals:z.string().trim().min(20).max(3000)
});
export const mentorshipSubmissionStatusSchema=z.enum(["new","reviewed","accepted","declined","archived"]);
export type MentorApplicationInput=z.infer<typeof mentorApplicationSchema>;
export type MentorshipRequestInput=z.infer<typeof mentorshipRequestSchema>;

export const mentorshipSessionRegistrationSchema=z.object({
 name:z.string().trim().min(2).max(120),
 email:z.string().trim().email().max(254).transform(value=>value.toLowerCase()),
 country:z.string().trim().min(2).max(100),
 consent:z.literal(true)
});
export type MentorshipSessionRegistrationInput=z.infer<typeof mentorshipSessionRegistrationSchema>;
export const mentorshipSessionRegistrationStatusSchema=z.enum(["new","confirmed","cancelled"]);
