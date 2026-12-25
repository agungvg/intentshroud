export type Confidentiality = "public" | "basic" | "advanced";
export interface Asset { assetId: string; decimals: number; blockchain: string; symbol: string; price?: number; priceUpdatedAt?: string; contractAddress?: string }
export interface IntentDraft {
  goal: string; originAsset: string; destinationAsset: string; amount: string;
  recipient: string; refundTo: string; slippageBps: number; deadlineMinutes: number;
  confidentiality: Confidentiality; maxSpendUsd: number; memo?: string;
}
export interface Policy {
  allowedOriginAssets: string[]; allowedDestinationAssets: string[];
  maxSpendUsd: number; dailyCapUsd: number; maxSlippageBps: number;
  maxDeadlineMinutes: number; recipientAllowlist: string[]; killSwitch: boolean;
}
export interface PolicyVerdict { decision: "allow" | "warn" | "block"; reasons: string[]; estimatedUsd: number | null }
export interface QuoteSummary {
  amountIn: string; amountOut: string; amountOutFormatted: string; amountInUsd: number;
  amountOutUsd: number; minAmountOut: string; timeEstimateSec: number;
  lossBps: number; signaturePresent: boolean; timestamp: string; correlationId: string | null;
  confidentialityEcho: string | null; dry: true;
}
