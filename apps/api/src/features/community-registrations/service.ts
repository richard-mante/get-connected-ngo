import {communityRegistrationSchema,type CommunityRegistrationInput} from "@get-connected/shared/schemas";
export class CommunityRegistrationService{
 parseInput(raw:unknown):{input:CommunityRegistrationInput}|{error:string}{
  const parsed=communityRegistrationSchema.safeParse(raw);
  if(!parsed.success)return {error:"Please check your name, email, country, interests, background and consent."};
  return {input:parsed.data};
 }
}