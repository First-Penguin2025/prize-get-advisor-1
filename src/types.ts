export interface DiagnosisResult {
  targetX: number; // Percentage X of optimal claw position (0-100)
  targetY: number; // Percentage Y of optimal claw position (0-100)
  settingType: string; // "橋渡し" | "3本爪確率機" | "たこ焼き" | "縦ハメ" | "平置き・その他"
  targetAimVisual?: string; // Markdown visual visual targeting guidance
  prizeStatus: string; // Prize situational analysis in Japanese
  strategy: string; // One-point strategy description
  minTurns: number; // Estimated min turns
  maxTurns: number; // Estimated max turns
  turnReason: string; // Explanation of play count and steps
}

export interface PresetChallenge {
  id: string;
  name: string;
  type: string;
  description: string;
  imageUrl: string;
}
