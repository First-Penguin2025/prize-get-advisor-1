import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI, Type } from "@google/genai";
import dotenv from "dotenv";

dotenv.config();

const PORT = 3000;

async function startServer() {
  const app = express();
  
  // Increase request size limit for images
  app.use(express.json({ limit: "20mb" }));

  // API routes FIRST
  app.post("/api/analyze-catcher", async (req, res) => {
    try {
      // Lazy initialization of Gemini client with API Key validation
      const apiKey = process.env.GEMINI_API_KEY;
      if (!apiKey || apiKey === "MY_GEMINI_API_KEY") {
        console.error("Analysis API Error: GEMINI_API_KEY environment variable is not set.");
        return res.status(400).json({
          error: "Gemini APIキー (GEMINI_API_KEY) が設定されていません。アプリを正常に動作させるために、画面右上の「Settings」>「Secrets」より「GEMINI_API_KEY」を設定してください。"
        });
      }

      const ai = new GoogleGenAI({
        apiKey: apiKey,
        httpOptions: {
          headers: {
            'User-Agent': 'aistudio-build',
          }
        }
      });

      const { imageBase64 } = req.body;
      if (!imageBase64) {
        return res.status(400).json({ error: "画像データが提供されていません。" });
      }

      // Ultra-robust extraction of MIME type and base64 parts from data URL
      let mimeType = "image/png";
      let data = imageBase64;
      if (imageBase64.startsWith("data:")) {
        const commaIndex = imageBase64.indexOf(",");
        if (commaIndex !== -1) {
          const prefix = imageBase64.substring(0, commaIndex);
          const mimeMatch = prefix.match(/data:([^;]+);base64/);
          if (mimeMatch) {
            mimeType = mimeMatch[1];
          }
          data = imageBase64.substring(commaIndex + 1);
        }
      }

      const imagePart = {
        inlineData: {
          mimeType: mimeType,
          data: data,
        },
      };

      const systemInstruction = `
あなたはクレーンゲーム（UFOキャッチャー）の伝説的な「達人アドバイザー」です。
ユーザーから画像（クレーンゲームの現在の状態）を受け取り、そこに写っている設定タイプ（橋渡し、たこ焼き、3本爪確率機、縦ハメ、平置き・その他）を正確に自動識別・分析・診断します。
初心者でも直感的に理解できるよう、フレンドリーでありながら圧倒的な知識を持つプロ中のプロとして、ベストなアプローチ、勝率80%以上の超具体的な攻略アドバイスを生成してください。
解説はそのまま音声で読み上げてもスムーズに伝わる自然な日本語口調にし、絵文字やマークダウンを適度に交えて視覚的・構造的にわかりやすく構築してください。
`;

      const promptText = `
画像からUFOキャッチャー（クレーンゲーム）の台の「設定タイプ」や「景品の状態」を極めて高い精度で自動識別してください。

【設定タイプの厳密な判別基準】
1. 「橋渡し」: 景品（主にフィギュアなどの中〜大型外箱）が、滑り止めゴムもしくはテープで覆われた平行な2本以上の金属製突っ張り棒（バー）の上に、斜めまたは直角に載っている状態。下に空間が空いており、バーとバーの隙間から下に落とす構造。
2. 「たこ焼き」: 赤や黒、青、白などの「たこ焼き用プレート」があり、たこ焼きプレートのくぼみの上にピンポン玉を落として、特定の赤く塗られた「アタリ穴」に載せる設定。周囲に白いネットトレイや、白いプラスチック皿、ピンポン玉が敷き詰められている。
3. 「3本爪確率機」: 大型または丸いぬいぐるみや球状の景品が床、もしくは少し高くなった仕切り（シールド）の中に大量または一個のみ置かれていて、3本アーム（3つの爪）で掴み上げる、もしくはシールドの際まで運ぶ筐体。
4. 「縦ハメ」: 主に長方形のフィギュア外箱などで、2本のバーや仕切り板の間に斜め〜縦向きに完全にはまり込んでおり、箱の片方のツバや底がバーの間に沈み込み、反対側が斜め上に極めて大きく浮き上がっている状態。
5. 「平置き・その他」: 景品が平らな床にそのまま置かれているもの、丸やD型のプラスチック製リング/紐が飛び出しておりアームで引っ張ってずらす台、反動台、バウンド台、缶バッジ吊り下げ、ゴムシールド。

【最新攻略技のネットファクトチェック & 物理コンタクト図との『完全な整合・方向性一本化』】
選択した「設定タイプ」ならびに「景品の種類（フィギュア、ぬいぐるみ、雑貨など）」に応じて、最新の攻略アドバイス（テコの原理、摩擦、重心）を設計してください。
・特に大きな球体（サッカーボール、大きな丸型ぬいぐるみ、球状クッションなど）の場合：
  真上から持ち上げる・掴むアプローチではアームパワー不足で逃げられやすいため、「掴む」のではなく「転がす」のが必勝法であることを強調してください。右または左のアームを球体側面に擦り付けるように降ろすことで、アーム閉口時に『アームの閉じ幅を使ったスライド転がし（スライド反動）』が発生し、接地点をピボット（支点）にして回転モーメントで景品が移動・ゴールへ転がる仕組みを強く指導してください。

特に、アプリ画面上の物理コンタクト図（秒数タイミング・移動シミュレーター）には、あなたの診断する「設定タイプ」に基づき、以下の補助線と注釈ラベルが「targetX, targetY」の周囲に直接オーバーレイ描画されます。ユーザーが混乱しないよう、回答する「targetAimVisual（アプローチ解説）」と「strategy（達人のワンポイント攻略法）」の内容・用語・狙い目の方向性は、これらと【絶対に完全一致】させてください：
- 「橋渡し」：「滑り止め突っ張りバー ①・②」が描かれ、「🎯 バーの隙間への爪ねじり込みポイント」を水色で直接指示。
- 「縦ハメ」：「滑り止め突っ張りバー ①・②」が描かれ、「🎯 起き上がった角底への摩擦押し下げ点」を黄色で直接指示。
- 「たこ焼き」：「🔴 たこ焼きプレート枠（赤穴のアタリ位置）」が描かれ、「🎯 山積みピンポン玉の最大効率すくい軸（Chute非表示）」をピンクで直接指示。
- 「3本爪確率機」：「🧱 獲得口の仕切りシールド壁（高シールド破線）」が描かれ、「🎯 ぬいぐるみ最重心キャッチの真上中心軸」を黄緑で指示。
- 「平置き・その他」：「🎯 反動スライド ＆ 引っ掛けスリップ作用点」を紫で指示。

言葉のアドバイスとキャンバス図の物理作用が100%一つの方向（整合した一本の実戦アプローチ）になるよう、フレンドリーかつプロの達人として解説してください。

【狙い目座標の指定 (targetX, targetY)】
画像全体の左上を(0,0)、右下を(100,100)とした際に、アームの中心軸またはツメの挿入位置として最も効果的なスポットを「targetX」「targetY」のパーセンテージ(0〜100、小数点1桁まで)で厳密にマーキングしてください。

以下のJSONスキーマに従ってJSONオブジェクトを1つだけ出力してください。余計な文字列やマークダウンのコードブロックラッパーなどは一切出力せず、パース可能な純粋なJSON文字列としてレスポンスしてください：

【JSONスキーマ】
{
  "targetX": 数値 (0〜100。狙い目アーム落とし位置のX軸パーセンテージ。例: 45.5),
  "targetY": 数値 (0〜100。狙い目アーム落とし位置のY軸パーセンテージ。例: 60.2),
  "settingType": "橋渡し" | "3本爪確率機" | "たこ焼き" | "縦ハメ" | "平置き・その他",
  "targetAimVisual": "🎯 今回の狙い目の内容。どこの部分を、どのアーム（左、右）で、どう狙うべきか、絵文字（🎯、🤖、⬇️など）をマルチに駆使して記述したマークダウンテキスト。そのまま台詞としても読める素晴らしい台詞口調にしてください。",
  "prizeStatus": "📦 現在の状況分析の内容。認識した設定タイプ名と、画像から完璧にスキャンされた景品の状態（傾き、ハマり具合、重心、バーの位置関係など）を説明したマークダウンテキスト。",
  "strategy": "💡 達人のワンポイント攻略法の内容。最新のネット攻略情報をベースにした、勝率80%以上のテクニカルな技の仕掛け方の詳細をテコの原理やアーム特性と共に、初心者に親しみやすい達人口調で解説したマークダウンテキスト。",
  "minTurns": 最小想定プレイ回数の整数 (例: 1),
  "maxTurns": 最大想定プレイ回数の整数 (例: 3),
  "turnReason": "🪙 獲得までの目安回数の理由部分。アームパワーが標準的であると仮定した、今後の展開予測や作戦フローを含んだマークダウンテキスト。"
}
`;

      const textPart = {
        text: promptText,
      };

      const responseSchema = {
        type: Type.OBJECT,
        properties: {
          targetX: { type: Type.NUMBER, description: "X軸パーセンテージ (0-100)" },
          targetY: { type: Type.NUMBER, description: "Y軸パーセンテージ (0-100)" },
          settingType: { type: Type.STRING, description: "台の設定タイプ" },
          targetAimVisual: { type: Type.STRING, description: "今回の狙い目内容（マークダウン）" },
          prizeStatus: { type: Type.STRING, description: "現在の状況分析（マークダウン）" },
          strategy: { type: Type.STRING, description: "達人のワンポイント攻略法（マークダウン）" },
          minTurns: { type: Type.INTEGER, description: "最短目安回数" },
          maxTurns: { type: Type.INTEGER, description: "最大目安回数" },
          turnReason: { type: Type.STRING, description: "獲得目安回数の理由（マークダウン）" }
        },
        required: [
          "targetX",
          "targetY",
          "settingType",
          "targetAimVisual",
          "prizeStatus",
          "strategy",
          "minTurns",
          "maxTurns",
          "turnReason"
        ]
      };

      // Exponential backoff auto-retry logic for highly-demanded API requests
      let response = null;
      let attempt = 0;
      const maxRetries = 3;
      const delay = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));

      while (attempt < maxRetries) {
        try {
          console.log(`Gemini API 呼び出し試行 ${attempt + 1}/${maxRetries} を開始します...`);
          response = await ai.models.generateContent({
            model: "gemini-3.5-flash",
            contents: { parts: [imagePart, textPart] },
            config: {
              systemInstruction: systemInstruction,
              responseMimeType: "application/json",
              responseSchema: responseSchema
            },
          });
          break; // Success! Break retry loop
        } catch (apiError: any) {
          attempt++;
          console.error(`Gemini Attempt ${attempt} 失敗:`, apiError);
          const errorMsg = (apiError.message || "").toLowerCase();
          const isTemporary = errorMsg.includes("503") || 
                              errorMsg.includes("unavailable") || 
                              errorMsg.includes("overloaded") || 
                              errorMsg.includes("high demand") || 
                              errorMsg.includes("429") || 
                              errorMsg.includes("rate limit") || 
                              errorMsg.includes("quota");

          if (isTemporary && attempt < maxRetries) {
            const waitTime = Math.pow(2, attempt) * 1000 + Math.floor(Math.random() * 1000);
            console.log(`一時的なサービス混雑エラーを検出しました。${waitTime}ms 後に再試行します...`);
            await delay(waitTime);
          } else {
            throw apiError; // Out of retries or non-retriable error
          }
        }
      }

      if (!response) {
        throw new Error("Geminiからの解析結果を取得できませんでした。");
      }

      const resultText = response.text;
      if (!resultText) {
        throw new Error("Geminiからの解析結果が空でした。");
      }

      const parsed = JSON.parse(resultText);
      res.json(parsed);
    } catch (error: any) {
      console.error("Analysis error:", error);
      let friendlyMessage = "画像の解析に失敗しました。もう一度お試しください。";
      const errorStr = (error.message || "").toLowerCase();
      
      if (
        errorStr.includes("503") || 
        errorStr.includes("unavailable") || 
        errorStr.includes("overloaded") || 
        errorStr.includes("high demand")
      ) {
        friendlyMessage = "現在、AIモデルサーバーへのアクセスが非常に集中しています（一時的な混雑エラー 503/UNAVAILABLE）。お手数ですが、3秒〜5秒ほど待ってからもう一度「達人診断を開始する」をクリックして再試行してください。";
      } else if (
        errorStr.includes("429") || 
        errorStr.includes("rate") || 
        errorStr.includes("limit") || 
        errorStr.includes("quota")
      ) {
        friendlyMessage = "API実行制限に達したか、アクセスが集中しています（エラー 429）。少し時間をおいてから再度お試しください。";
      } else if (error.message) {
        friendlyMessage = `診断エラーが発生しました: ${error.message}`;
      }
      
      res.status(500).json({ error: friendlyMessage });
    }
  });

  // Vite middleware for development
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on port ${PORT}`);
  });
}

startServer();
