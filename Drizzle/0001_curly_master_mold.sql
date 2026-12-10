ALTER TYPE "public"."session_type" ADD VALUE 'sydney' BEFORE 'london';--> statement-breakpoint
ALTER TYPE "public"."session_type" ADD VALUE 'tokyo' BEFORE 'london';--> statement-breakpoint
CREATE TABLE "trade_sessions" (
	"trade_id" uuid NOT NULL,
	"session_id" uuid NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "trade_sessions_trade_id_session_id_pk" PRIMARY KEY("trade_id","session_id")
);
--> statement-breakpoint
ALTER TABLE "trades" DROP CONSTRAINT "trades_session_id_trading_sessions_id_fk";
--> statement-breakpoint
DROP INDEX "trades_session_idx";--> statement-breakpoint
ALTER TABLE "trade_sessions" ADD CONSTRAINT "trade_sessions_trade_id_trades_id_fk" FOREIGN KEY ("trade_id") REFERENCES "public"."trades"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "trade_sessions" ADD CONSTRAINT "trade_sessions_session_id_trading_sessions_id_fk" FOREIGN KEY ("session_id") REFERENCES "public"."trading_sessions"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "trade_sessions_session_idx" ON "trade_sessions" USING btree ("session_id");--> statement-breakpoint
CREATE UNIQUE INDEX "trading_sessions_account_type_start_unique" ON "trading_sessions" USING btree ("account_id","session_type","started_at");--> statement-breakpoint
ALTER TABLE "trades" DROP COLUMN "session_id";