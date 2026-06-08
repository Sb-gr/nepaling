/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

interface TranslationItem {
  language: string;
  translatedText: string;
}

/**
 * Exports optimized reports and their corresponding translations into Microsoft Word compatible .doc format
 */
export function exportToDocx(
  title: string,
  rawText: string,
  improvedText: string,
  translations: TranslationItem[],
  optionsList: string[]
) {
  const dateStr = new Date().toLocaleDateString("en-US", {
    weekday: "long",
    year: "numeric",
    month: "long",
    day: "numeric",
  });

  const htmlContent = `
    <html xmlns:o="urn:schemas-microsoft-com:office:office" xmlns:w="urn:schemas-microsoft-com:office:word" xmlns="http://www.w3.org/TR/REC-html40">
    <head>
      <meta charset="utf-8">
      <title>${title}</title>
      <style>
        body { 
          font-family: 'Helvetica Neue', Helvetica, Arial, sans-serif; 
          line-height: 1.6; 
          color: #1f2937; 
          padding: 24px;
        }
        .header { 
          text-align: center; 
          border-bottom: 3px solid #3b82f6; 
          padding-bottom: 16px; 
          margin-bottom: 32px; 
        }
        .brand {
          font-size: 11px;
          text-transform: uppercase;
          letter-spacing: 2px;
          color: #3b82f6;
          font-weight: bold;
        }
        .title { 
          color: #111827; 
          font-size: 26px; 
          font-weight: bold; 
          margin-top: 8px;
          margin-bottom: 8px; 
        }
        .meta { 
          color: #6b7280; 
          font-size: 13px; 
          margin-bottom: 20px; 
        }
        .section-title { 
          color: #1e3a8a; 
          border-bottom: 2px solid #e5e7eb; 
          padding-bottom: 6px; 
          margin-top: 32px; 
          margin-bottom: 14px; 
          font-size: 18px; 
          font-weight: bold; 
        }
        .box { 
          background-color: #f9fafb; 
          border: 1px solid #e5e7eb;
          border-left: 5px solid #6b7280; 
          padding: 16px; 
          margin-bottom: 20px; 
          font-family: system-ui, -apple-system, sans-serif;
          white-space: pre-wrap;
          color: #4b5563;
        }
        .content-block { 
          padding: 8px 0; 
          margin-bottom: 20px; 
          font-size: 15px;
          line-height: 1.7;
          white-space: pre-wrap;
          color: #111827;
        }
        .features-list { 
          margin-top: 10px; 
          margin-bottom: 20px; 
        }
        .badge { 
          background-color: #eff6ff; 
          color: #1e40af;
          border: 1px solid #bfdbfe;
          padding: 4px 10px; 
          border-radius: 9999px; 
          font-size: 12px; 
          margin-right: 8px; 
          margin-bottom: 8px;
          display: inline-block; 
        }
        .footer {
          margin-top: 60px;
          border-top: 1px solid #e5e7eb;
          padding-top: 16px;
          font-size: 11px;
          color: #9ca3af;
          text-align: center;
        }
      </style>
    </head>
    <body>
      <div class="header">
        <div class="brand">Nepali AI Report Editor & Transliteration Hub</div>
        <div class="title">${title}</div>
        <div class="meta">Exported on ${dateStr}</div>
      </div>
      
      <div class="section-title">Optimisation Standards Applied</div>
      <div class="features-list">
        ${optionsList.map(opt => `<span class="badge">✓ ${opt}</span>`).join("")}
      </div>

      <div class="section-title">1. Original Draft / Input Text</div>
      <div class="box">${rawText}</div>

      <div class="section-title">2. AI-Improved Optimized Report</div>
      <div class="content-block">${improvedText}</div>

      ${translations.map((t, idx) => `
        <div class="section-title">3.${idx + 1} Translated Version (${t.language})</div>
        <div class="content-block" style="border-left: 4px solid #8b5cf6; padding-left: 16px; background-color: #fbfbfe; padding-top: 12px; padding-bottom: 12px;">${t.translatedText}</div>
      `).join("")}

      <div class="footer">
        This document was synthesized and verified by matching spelling & logic through phonetic processing. 
        Developed in Nepal for bilingual accuracy, grammar and reporting.
      </div>
    </body>
    </html>
  `;
  
  const blob = new Blob(['\ufeff' + htmlContent], {
    type: 'application/msword'
  });
  
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  
  // Clean filename
  const cleanTitle = title.trim().toLowerCase().replace(/[^a-z0-9]+/g, '_') || "nepali_ai_report";
  a.download = `${cleanTitle}_report.doc`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

/**
 * Triggers a beautiful structured print/pdf setup that leverages the browser's 
 * high-fidelity print system, ensuring Devanagari/Nepali text works absolutely 
 * perfectly with native typographic ligatures.
 */
export function exportToPdf(
  title: string,
  rawText: string,
  improvedText: string,
  translations: TranslationItem[],
  optionsList: string[]
) {
  // Create an elegant print window or hidden iframe to fetch styled parameters
  const iframe = document.createElement("iframe");
  iframe.style.position = "fixed";
  iframe.style.right = "0";
  iframe.style.bottom = "0";
  iframe.style.width = "0";
  iframe.style.height = "0";
  iframe.style.border = "0";
  document.body.appendChild(iframe);

  const doc = iframe.contentWindow?.document || iframe.contentDocument;
  if (!doc) return;

  const dateStr = new Date().toLocaleDateString("en-US", {
    weekday: "long",
    year: "numeric",
    month: "long",
    day: "numeric",
  });

  const content = `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="utf-8">
      <title>${title}</title>
      <style>
        @import url('https://fonts.googleapis.com/css2?family=Mukta:wght@400;500;600;700&family=Inter:wght@400;500;600;700&display=swap');
        
        body { 
          font-family: 'Inter', 'Mukta', sans-serif; 
          line-height: 1.6; 
          color: #1f2937; 
          padding: 40px;
          max-width: 800px;
          margin: 0 auto;
        }
        
        /* Print specifics */
        @media print {
          body { padding: 0; margin: 0; font-size: 12pt; }
          .no-print { display: none; }
          .page-break { page-break-before: always; }
        }

        .header { 
          border-bottom: 2px solid #2563eb; 
          padding-bottom: 16px; 
          margin-bottom: 28px; 
        }
        .brand {
          font-size: 9pt;
          text-transform: uppercase;
          letter-spacing: 2px;
          color: #2563eb;
          font-weight: 700;
        }
        .title { 
          color: #111827; 
          font-size: 22pt; 
          font-weight: 800; 
          margin: 6px 0; 
        }
        .meta { 
          color: #6b7280; 
          font-size: 10pt; 
        }
        .section-title { 
          color: #1e3a8a; 
          border-bottom: 1px solid #e5e7eb; 
          padding-bottom: 4px; 
          margin-top: 28px; 
          margin-bottom: 12px; 
          font-size: 14pt; 
          font-weight: 700; 
        }
        .box { 
          background-color: #f9fafb; 
          border: 1px solid #e5e7eb;
          border-left: 4px solid #6b7280; 
          padding: 16px; 
          margin-bottom: 20px; 
          white-space: pre-wrap;
          color: #4b5563;
          font-size: 11pt;
        }
        .content-block { 
          padding: 4px 0; 
          margin-bottom: 20px; 
          font-size: 11.5pt;
          line-height: 1.6;
          white-space: pre-wrap;
          color: #111827;
        }
        .badge { 
          background-color: #eff6ff; 
          color: #1e40af;
          border: 1px solid #bfdbfe;
          padding: 3px 8px; 
          border-radius: 12px; 
          font-size: 9pt; 
          margin-right: 6px; 
          margin-bottom: 6px;
          display: inline-block; 
        }
        .footer {
          margin-top: 50px;
          border-top: 1px solid #e5e7eb;
          padding-top: 12px;
          font-size: 9pt;
          color: #9cb3af;
          text-align: center;
        }
      </style>
    </head>
    <body>
      <div class="header">
        <div class="brand">Nepali AI Report Editor & Transliteration Hub</div>
        <div class="title">${title}</div>
        <div class="meta">Generated and exported on ${dateStr}</div>
      </div>
      
      <div class="section-title">Optimisation Filters Applied</div>
      <div style="margin-bottom: 20px;">
        ${optionsList.map(opt => `<span class="badge">✓ ${opt}</span>`).join("")}
      </div>

      <div class="section-title">1. Original Draft / Romanized Transcription</div>
      <div class="box">${rawText}</div>

      <div class="section-title">2. AI-Improved Optimized Report</div>
      <div class="content-block">${improvedText}</div>

      ${translations.map((t, idx) => `
        <div class="page-break"></div>
        <div class="section-title">${idx + 3}. Translation (${t.language})</div>
        <div class="content-block" style="border-left: 4px solid #8b5cf6; padding-left: 16px; background-color: #fbfbfe; padding: 12px;">${t.translatedText}</div>
      `).join("")}

      <div class="footer">
        Exported Document | Highly Accurate Unicode Nepali and Professional English Processing Framework
      </div>

      <script>
        window.onload = function() {
          window.print();
          setTimeout(function() {
            window.frameElement.remove();
          }, 1000);
        };
      </script>
    </body>
    </html>
  `;

  doc.open();
  doc.write(content);
  doc.close();
}
