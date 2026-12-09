import io, os, json, re
shell = io.open('shell_hero.html', encoding='utf-8').read()
eng = io.open('engine_hero.js', encoding='utf-8').read()

# questions.json（老師可直接改）優先；冇就用 shell 內建題
if os.path.exists('questions.json'):
    bank = json.load(io.open('questions.json', encoding='utf-8'))
    i = shell.index('const DEFAULT_BANK=[')
    j = shell.index('];', i) + 1
    body = ',\n'.join(json.dumps(q, ensure_ascii=False) for q in bank)
    shell = shell[:i] + 'const DEFAULT_BANK=[\n' + body + ',\n]' + shell[j:]
    # 題庫有新的課題代號時，自動補下拉選單
    have = set(re.findall(r'<option value="([^"]+)"', shell))
    extra = []
    for t in sorted({q['t'] for q in bank}):
        if t not in have:
            extra.append('<option value="%s">%s</option>' % (t, t))
    if extra:
        shell = shell.replace('<option value="all">', ''.join(extra) + '<option value="all">', 1)
    print('bank:', len(bank), 'questions, extra topics:', len(extra))

out = shell + '<script>\n' + eng + '\n</script>\n</body>\n</html>\n'
io.open('index.html', 'w', encoding='utf-8', newline='\n').write(out)
print('written', len(out)//1024, 'KB')
