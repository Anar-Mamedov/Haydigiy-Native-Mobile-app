function escapeAttr(value: string | number): string {
  return String(value)
    .replace(/&/g, '&amp;')
    .replace(/"/g, '&quot;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

function hiddenInput([name, value]: [string, string | number]): string {
  return `<input type="hidden" name="${escapeAttr(name)}" value="${escapeAttr(value)}" />`;
}

/** An HTML page for the payment WebView that POSTs `fields` to `action` as soon as it loads. */
export function buildAutoSubmitFormHtml(
  action: string,
  fields: [string, string | number][],
): string {
  return `<!DOCTYPE html>
<html>
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1, maximum-scale=1" />
  </head>
  <body>
    <form id="bank-form" method="post" action="${escapeAttr(action)}">
      ${fields.map(hiddenInput).join('\n      ')}
    </form>
    <script>document.getElementById('bank-form').submit();</script>
  </body>
</html>`;
}
