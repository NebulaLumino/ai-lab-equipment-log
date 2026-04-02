import { NextRequest, NextResponse } from "next/server";

export async function POST(req: NextRequest) {
  const body = await req.json();
  const { equipmentName, lastCalibration, usageFrequency, manufacturer } = body;

  if (!equipmentName) {
    return NextResponse.json({ error: "Equipment name is required" }, { status: 400 });
  }

  const apiKey = process.env.OPENAI_API_KEY;
  if (!apiKey) {
    return NextResponse.json({ error: "API key not configured" }, { status: 500 });
  }

  const prompt = `You are an expert laboratory manager and quality assurance specialist. Generate a comprehensive equipment calibration schedule, maintenance checklist, and log entry template for the following lab equipment.

**Equipment Name:** ${equipmentName}
**Last Calibration Date:** ${lastCalibration || "Not specified"}
**Usage Frequency:** ${usageFrequency || "Not specified"}
**Manufacturer:** ${manufacturer || "Not specified"}

Please provide:

## EQUIPMENT OVERVIEW
- Equipment name and model type
- Critical measurement parameters
- Accuracy/precision requirements
- Manufacturer recommended calibration interval
- Applicable standards (ISO, NIST, ASTM, etc.)

## CALIBRATION SCHEDULE
A recommended calibration schedule including:
- Calibration interval (daily / weekly / monthly / quarterly / annually based on usage)
- NIST-traceable reference standards required
- Internal vs. external (accredited lab) calibration recommendation
- Acceptable tolerance limits
- Next calibration due date (calculate based on last calibration + interval)

## MAINTENANCE CHECKLIST
Organized by frequency:

### Daily Checks
- Pre-use verification steps
- Visual inspection items
- Functional tests

### Weekly/Monthly Checks
- Cleaning procedures
- Component inspection
- Performance verification

### Quarterly/Annual Checks
- Deep cleaning / consumable replacement
- Firmware updates
- Full system calibration
- Service engineer visit

## LOG ENTRY TEMPLATE
A reusable log entry template with fields:
- Date & Time
- Technician/Operator Name
- Equipment ID / Serial Number
- Type of entry (calibration / maintenance / malfunction)
- Procedure performed (reference SOP number)
- Results / readings
- Pass/Fail determination
- Corrective action if needed
- Next due date
- Signature

## TROUBLESHOOTING QUICK REFERENCE
3–5 common issues, symptoms, and resolution steps.

## COMPLIANCE NOTES
Note any GLP, GMP, ISO 17025, or FDA 21 CFR Part 11 requirements relevant to this equipment.

Be thorough and practical. The output should be directly usable in a real laboratory quality management system.`;

  try {
    const response = await fetch("https://api.deepseek.com/v1/chat/completions", {
      method: "POST",
      headers: {
        "Authorization": `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: "deepseek-chat",
        messages: [{ role: "user", content: prompt }],
        temperature: 0.7,
        max_tokens: 2500,
      }),
    });

    if (!response.ok) {
      const err = await response.text();
      return NextResponse.json({ error: `DeepSeek API error: ${err}` }, { status: 502 });
    }

    const data = await response.json();
    const content = data.choices?.[0]?.message?.content || "No response generated.";
    return NextResponse.json({ result: content });
  } catch (e: unknown) {
    const message = e instanceof Error ? e.message : "Unknown error";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
