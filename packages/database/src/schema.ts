import { sqliteTable, text, integer, index, uniqueIndex } from "drizzle-orm/sqlite-core";
export const content=sqliteTable("content",{id:text("id").primaryKey(),type:text("type").notNull(),title:text("title").notNull(),slug:text("slug").notNull().unique(),summary:text("summary"),body:text("body"),metadata:text("metadata"),status:text("status").notNull().default("draft"),publishedAt:integer("published_at",{mode:"timestamp"}),createdAt:integer("created_at",{mode:"timestamp"}).notNull(),updatedAt:integer("updated_at",{mode:"timestamp"}).notNull()});
export const media=sqliteTable("media",{id:text("id").primaryKey(),objectKey:text("object_key").notNull().unique(),filename:text("filename").notNull(),contentType:text("content_type").notNull(),size:integer("size").notNull(),alt:text("alt"),caption:text("caption"),width:integer("width"),height:integer("height"),visibility:text("visibility").notNull().default("private"),createdAt:integer("created_at",{mode:"timestamp"}).notNull(),updatedAt:integer("updated_at",{mode:"timestamp"}).notNull()});
export const enquiries=sqliteTable("enquiries",{
 id:text("id").primaryKey(),
 name:text("name").notNull(),
 email:text("email").notNull(),
 phone:text("phone"),
 subject:text("subject").notNull(),
 message:text("message").notNull(),
 status:text("status").notNull().default("new"),
 internalNote:text("internal_note"),
 ipHash:text("ip_hash"),
 createdAt:integer("created_at",{mode:"timestamp"}).notNull(),
 updatedAt:integer("updated_at",{mode:"timestamp"}).notNull()
},table=>({statusCreated:index("enquiries_status_created_idx").on(table.status,table.createdAt),created:index("enquiries_created_idx").on(table.createdAt)}));

export const organizationSettings=sqliteTable("organization_settings",{
 key:text("key").primaryKey(),
 value:text("value").notNull(),
 updatedAt:integer("updated_at",{mode:"timestamp"}).notNull()
});

export const enquiryRateLimits=sqliteTable("enquiry_rate_limits",{
 key:text("key").primaryKey(),
 windowStarted:integer("window_started").notNull(),
 count:integer("count").notNull()
},table=>({window:index("enquiry_rate_limits_window_idx").on(table.windowStarted)}));

export const opportunities=sqliteTable("opportunities",{
 id:text("id").primaryKey(),
 title:text("title").notNull(),
 slug:text("slug").notNull().unique(),
 summary:text("summary").notNull(),
 description:text("description").notNull(),
 category:text("category").notNull(),
 country:text("country").notNull(),
 educationLevel:text("education_level").notNull(),
 opportunityType:text("opportunity_type").notNull(),
 deadline:text("deadline").notNull(),
 eligibility:text("eligibility").notNull(),
 requirements:text("requirements").notNull(),
 instructions:text("instructions").notNull(),
 applicationUrl:text("application_url"),
 status:text("status").notNull().default("draft"),
 publishedAt:integer("published_at",{mode:"timestamp"}),
 createdAt:integer("created_at",{mode:"timestamp"}).notNull(),
 updatedAt:integer("updated_at",{mode:"timestamp"}).notNull()
},table=>({
 statusDeadline:index("opportunities_status_deadline_idx").on(table.status,table.deadline),
 category:index("opportunities_category_idx").on(table.category),
 country:index("opportunities_country_idx").on(table.country),
 type:index("opportunities_type_idx").on(table.opportunityType)
}));

export const communityRegistrations=sqliteTable("community_registrations",{
 id:text("id").primaryKey(),
 name:text("name").notNull(),
 email:text("email").notNull(),
 country:text("country").notNull(),
 interests:text("interests").notNull(),
 background:text("background").notNull(),
 consentAt:integer("consent_at").notNull(),
 status:text("status").notNull().default("new"),
 confirmationEmailStatus:text("confirmation_email_status").notNull().default("not_configured"),
 ipHash:text("ip_hash"),
 createdAt:integer("created_at",{mode:"timestamp"}).notNull(),
 updatedAt:integer("updated_at",{mode:"timestamp"}).notNull()
},table=>({
 emailUnique:uniqueIndex("community_registrations_email_unique").on(table.email),
 statusCreated:index("community_registrations_status_created_idx").on(table.status,table.createdAt),
 created:index("community_registrations_created_idx").on(table.createdAt)
}));

export const mentorshipSubmissions=sqliteTable("mentorship_submissions",{
 id:text("id").primaryKey(),
 submissionType:text("submission_type").notNull(),
 name:text("name").notNull(),
 email:text("email").notNull(),
 country:text("country").notNull(),
 background:text("background").notNull(),
 expertise:text("expertise"),
 interests:text("interests"),
 yearsExperience:integer("years_experience"),
 motivation:text("motivation"),
 goals:text("goals"),
 consentAt:integer("consent_at").notNull(),
 status:text("status").notNull().default("new"),
 ipHash:text("ip_hash"),
 createdAt:integer("created_at",{mode:"timestamp"}).notNull(),
 updatedAt:integer("updated_at",{mode:"timestamp"}).notNull()
},table=>({
 typeStatusCreated:index("mentorship_submissions_type_status_created_idx").on(table.submissionType,table.status,table.createdAt),
 created:index("mentorship_submissions_created_idx").on(table.createdAt)
}));

export const mentorshipSessionRegistrations=sqliteTable("mentorship_session_registrations",{
 id:text("id").primaryKey(),
 sessionId:text("session_id").notNull().references(()=>content.id,{onDelete:"cascade"}),
 sessionSlug:text("session_slug").notNull(),
 name:text("name").notNull(),
 email:text("email").notNull(),
 country:text("country").notNull(),
 consentAt:integer("consent_at").notNull(),
 status:text("status").notNull().default("new"),
 createdAt:integer("created_at",{mode:"timestamp"}).notNull(),
 updatedAt:integer("updated_at",{mode:"timestamp"}).notNull()
},table=>({
 sessionEmailUnique:uniqueIndex("mentorship_session_registrations_session_email_unique").on(table.sessionId,table.email),
 sessionStatusCreated:index("mentorship_session_registrations_session_status_created_idx").on(table.sessionId,table.status,table.createdAt),
 created:index("mentorship_session_registrations_created_idx").on(table.createdAt)
}));

export const staffUsers=sqliteTable("staff_users",{
 email:text("email").primaryKey(),
 passwordHash:text("password_hash"),
 role:text("role").notNull().default("admin"),
 status:text("status").notNull().default("active"),
 createdAt:integer("created_at",{mode:"timestamp"}).notNull(),
 updatedAt:integer("updated_at",{mode:"timestamp"}).notNull()
},table=>({
 roleStatus:index("staff_users_role_status_idx").on(table.role,table.status),
 updated:index("staff_users_updated_idx").on(table.updatedAt)
}));


export const adminSessions=sqliteTable("admin_sessions",{
 tokenHash:text("token_hash").primaryKey(),
 email:text("email").notNull().references(()=>staffUsers.email,{onDelete:"cascade"}),
 createdAt:integer("created_at").notNull(),
 expiresAt:integer("expires_at").notNull(),
 lastSeenAt:integer("last_seen_at").notNull()
},table=>({
 email:index("admin_sessions_email_idx").on(table.email),
 expiry:index("admin_sessions_expiry_idx").on(table.expiresAt)
}));

export const staffInvites=sqliteTable("staff_invites",{
 tokenHash:text("token_hash").primaryKey(),
 email:text("email").notNull(),
 role:text("role").notNull(),
 createdBy:text("created_by").notNull(),
 createdAt:integer("created_at").notNull(),
 expiresAt:integer("expires_at").notNull(),
 usedAt:integer("used_at"),
 acceptanceNonce:text("acceptance_nonce")
},table=>({email:index("staff_invites_email_idx").on(table.email)}));

export const authLoginAttempts=sqliteTable("auth_login_attempts",{
 bucketKey:text("bucket_key").primaryKey(),
 windowStarted:integer("window_started").notNull(),
 attempts:integer("attempts").notNull()
},table=>({window:index("auth_login_attempts_window_idx").on(table.windowStarted)}));
