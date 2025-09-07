
// This makes TypeScript aware of the global jspdf object from the CDN script
declare const jspdf: any;

function createDownloadLink(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

export function downloadAsHTML(content: string) {
  const htmlContent = `
    <!DOCTYPE html>
    <html lang="zh-Hant">
    <head>
        <meta charset="UTF-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>翻譯結果</title>
        <style>
            body { font-family: sans-serif; line-height: 1.6; padding: 20px; }
            pre { white-space: pre-wrap; word-wrap: break-word; }
        </style>
    </head>
    <body>
        <pre>${content.replace(/</g, "&lt;").replace(/>/g, "&gt;")}</pre>
    </body>
    </html>
  `;
  const blob = new Blob([htmlContent], { type: 'text/html' });
  createDownloadLink(blob, 'translation.html');
}

export function downloadAsPDF(content: string) {
  const { jsPDF } = jspdf;
  const doc = new jsPDF();
  
  // NOTE: Default jsPDF fonts have limited support for CJK characters.
  // For full support, a CJK-compatible font would need to be embedded,
  // which is a more advanced use case. This implementation will work
  // for latin characters and may render some CJK characters depending on the environment.
  // Setting a standard font.
  doc.setFont('Helvetica');

  const lines = doc.splitTextToSize(content, 180); // 180 is the width of the text block
  doc.text(lines, 10, 10);
  doc.save('translation.pdf');
}
