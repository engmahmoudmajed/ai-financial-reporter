import { useState, type ChangeEvent, type FormEvent } from "react";
import { OpenRouter } from "@openrouter/sdk";
import { dates } from "../utils/dates";

const openrouter = new OpenRouter({
  apiKey: import.meta.env.VITE_AI_API_KEY ?? "",
});

export default function App() {
  const [tickers, setTickers] = useState<string[]>([]);
  const [tickerInput, setTickerInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [report, setReport] = useState("");
  const [apiMessage, setApiMessage] = useState("");
  const [error, setError] = useState("");

  const handleSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    const ticker = tickerInput.trim().toUpperCase();

    if (ticker.length < 3) {
      setError(
        "You must add at least one ticker. Example: TSLA, AAPL, NVDA."
      );
      return;
    }

    if (tickers.includes(ticker)) {
      setError("Ticker already added.");
      return;
    }

    setTickers((prev) => [...prev, ticker]);
    setTickerInput("");
    setError("");
  };

  async function fetchStockData(): Promise<void> {
    setLoading(true);
    setError("");
    setReport("");
    setApiMessage("Fetching stock data...");

    try {
      const stockData = await Promise.all(
        tickers.map(async (ticker) => {
          const url = `https://api.polygon.io/v2/aggs/ticker/${ticker}/range/1/day/${dates.startDate}/${dates.endDate}?apiKey=${import.meta.env.VITE_POLYGON_API_KEY}`;

          const response = await fetch(url);

          if (!response.ok) {
            throw new Error(`Failed to fetch ${ticker}`);
          }

          return await response.text();
        })
      );

      await fetchReport(stockData.join("\n\n"));
    } catch (err) {
      console.error(err);
      setError("There was an error fetching stock data.");
      setLoading(false);
    }
  }

  async function fetchReport(data: string): Promise<void> {
    try {
      setApiMessage("Generating AI report...");
      setReport("");

      const result = await openrouter.chat.send({
        chatRequest: {
          model: "nvidia/nemotron-3-ultra-550b-a55b:free",
          stream: true,
          messages: [
            {
              role: "system",
              content: `
You are an expert financial analyst.

Analyze the supplied stock data and produce a report.

The report should include:

• Overall market summary.
• One section for each stock.
• Trend (Bullish/Bearish/Neutral).
• Price movement.
• Volatility.
• Comparison between stocks.
• Investment insights.

Return the report in clean plain text without markdown code fences or markdown formatting. Use clear section headings, short paragraphs, and bullet points.
`,
            },
            {
              role: "user",
              content: `Stock data:\n\n${data}`,
            },
          ],
        },
      });

      let responseText = "";

      const isAsyncIterable =
        result && typeof (result as any)[Symbol.asyncIterator] === "function";

      if (isAsyncIterable) {
        for await (const chunk of result as any) {
          const content = chunk?.choices?.[0]?.delta?.content;
          if (typeof content === "string") {
            responseText += content;
            setReport(responseText);
          }
        }
      } else if ((result as any)?.choices) {
        const message = (result as any).choices?.[0]?.message;
        if (typeof message?.content === "string") {
          responseText = message.content;
        } else if (Array.isArray(message?.content)) {
          responseText = message.content
            .map((item: any) => item?.text ?? "")
            .join("");
        }
        setReport(responseText);
      } else {
        setReport("Unable to parse AI response.");
      }
    } catch (err) {
      console.error(err);
      setError("Failed to generate AI report.");
    } finally {
      setLoading(false);
    }
  }

  function renderReport(reportText: string) {
    const cleanText = reportText
      .replace(/```[\s\S]*?```/g, "")
      .replace(/`([^`]+)`/g, "$1")
      .replace(/\r\n/g, "\n")
      .trim();

    return cleanText
      .split(/\n\s*\n+/)
      .map((block, index) => {
        const lines = block
          .split("\n")
          .map((line) => line.trim())
          .filter(Boolean);

        if (lines.length === 0) {
          return null;
        }

        if (lines.length === 1) {
          const headingMatch = lines[0].match(/^#{1,6}\s*(.*)$/);
          if (headingMatch) {
            return (
              <h3 key={index}>{headingMatch[1].trim()}</h3>
            );
          }
        }

        const isList = lines.every((line) => /^([-*•]|\d+\.)\s+/.test(line));
        if (isList) {
          return (
            <ul key={index}>
              {lines.map((line, lineIndex) => {
                const item = line.replace(/^([-*•]|\d+\.)\s+/, "");
                return <li key={lineIndex}>{item}</li>;
              })}
            </ul>
          );
        }

        return (
          <p key={index}>
            {lines.map((line, lineIndex) => (
              <span key={lineIndex}>
                {line}
                {lineIndex < lines.length - 1 && <br />}
              </span>
            ))}
          </p>
        );
      })
      .filter(Boolean);
  }

  return (
    <div>
      {!loading && report === "" && (
        <div className="action-panel">
          <form onSubmit={handleSubmit}>
            <label
              style={{
                color: error ? "red" : "inherit",
              }}
            >
              {error || "Enter a stock ticker"}
            </label>

            <input
              placeholder="TSLA"
              value={tickerInput}
              onChange={(e: ChangeEvent<HTMLInputElement>) =>
                setTickerInput(e.target.value)
              }
            />

            <button type="submit">Add</button>
          </form>

          <div className="ticker-choice-display">
            {tickers.map((ticker) => (
              <span
                key={ticker}
                className="ticker"
              >
                {ticker}
              </span>
            ))}
          </div>

          <button
            className="generate-report-btn"
            disabled={tickers.length === 0}
            onClick={fetchStockData}
          >
            Generate Report
          </button>
        </div>
      )}

      {loading && (
        <div className="loading-panel">
          <h3>{apiMessage}</h3>

          {report && (
            <div className="output-panel">
              {renderReport(report)}
            </div>
          )}

          {error && <p>{error}</p>}
        </div>
      )}

      {!loading && report && (
        <div className="output-panel">
          <h2>AI Stock Report</h2>
          {renderReport(report)}
        </div>
      )}
    </div>
  );
}