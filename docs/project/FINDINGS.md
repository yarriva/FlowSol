# ממצאים

מקרא: ✅ אומת בפועל · ⛔ אומת שחסום · 📄 תאורטי או מתועד, לא נבדק · ❓ לא ידוע

## תשתית (נבדק 2026-12-02)
| נושא | מצב | ראיה |
|---|---|---|
| סביבת ענן | ✅ | הסשן רץ על `anthropic_cloud` ולא תלוי במחשב מקומי |
| קריאה, commit ו-push ל-FlowSol | ✅ | push dry-run עבר, ו-push אמיתי של commit `507c587` הצליח |
| בידוד כתיבה ברמת הסשן | ✅ | push dry-run ל-`yarriva/connect4` ול-`idop1/HR` נחסם ב-proxy (403) |
| בידוד כתיבה ברמת GitHub | ❓ | `list_repos` מדווח `can_push` ל-12 מאגרים. לא ידוע מה המקור של זה |
| הרשאות על FlowSol | ✅ | ה-API מחזיר `admin, maintain, push, triage, pull` |
| רשת יוצאת | ✅ חלקי | בסביבת `flowsol` רק yarriva.com, ‏yarriva.github.io ומנהלי חבילות פתוחים. ‏example.com נחסם |
| Actions API | ✅ | קריאת ריצות ולוגים, ו-rerun, עובדים דרך ה-proxy |
| Pages API | ⛔ | ה-proxy חוסם את הנתיב: "Access to this GitHub API path is not permitted" |
| משימה מתוזמנת | ✅ נוצרה, 📄 לא רצה עדיין | `trig_01FtZNcHkwk7bZWtKi8Jf4LW`, מתחילת השעה ועוד 48 דקות, בסביבה `flowsol` |
| מרווח מינימלי לתזמון | 📄 | לפי תיעוד הכלי: בדרך כלל שעה |
| סוכני משנה | ✅ חלקי | סוכני web-fetch רצו. הם חולקים את הקונטיינר ואת ההרשאות של הסשן |
| מכסות מנוי | ❓ | הסשן מדווח `five_hour: allowed`. סוג המנוי ומגבלותיו לא אומתו |

## דף המעבדה הקיים (נקרא 2026-12-02)
`https://yarriva.github.io/yarriva_labs/projects/flow-sol/` מקשר ל-14 נכסים תחת `/yarriva_labs/media/flow-sol/`. ביניהם `FlowToken-0.1.68.sol`, ‏`FlowToken-abi.json`, תמונות runtime ו-reserve, ותוצאות ניתוח (`*-result.json`, `*.py`), וגם `provenance-README.txt`. הדף מקשר גם לפיד `news/feeds/flow-sol.xml` ולחוזה ב-Polygonscan, בכתובת `0x02c1800c06E183Cb16ae47b1F53eA5eC09Efd432`.
**השלכה:** הנכסים האלה צריכים להישמר כשהדף יוחלף. הם במאגר המעבדה ולא הועתקו ל-FlowSol.
