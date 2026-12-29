/* i18n.js — שפת ממשק למצב קריאה (Following Otzaria / עברית / English)
 *
 * שלוש אפשרויות, נשמרות ב-localStorage תחת reading-mode-lang:
 *   auto  — ברירת מחדל: לפי שפת אוצריא (plugin.boot / app.getLocale)
 *   he    — עברית תמיד
 *   en    — אנגלית תמיד
 *
 * התרגום לעברית הוא לא כלום: המחרוזות במקור עבריות. באנגלית עוברים על צמתי
 * הטקסט ועל title/placeholder/aria-label ומחליפים מחרוזת שיש לה תרגום מדויק
 * במילון (או תבנית עם מספרים). MutationObserver מתרגם גם תוכן שנבנה אחר כך.
 * לא מתורגם: תוכן הספר (‎#scroller‎), תוכן העניינים והמפרשים, שמות קדושים,
 * ויומן השינויים (הערות גרסה היסטוריות).
 *
 * אין כאן location.reload() בזיהוי אוטומטי: זו הסיבה ללופ טעינה אינסופי
 * כשאוצריא באנגלית. באנגלית התרגום חל במקום; חזרה לעברית (החלפה שאי אפשר
 * לבטל ב-DOM) עושה טעינה אחת, ורק כשה-DOM מתורגם בפועל.
 */
(function () {
  'use strict';

  var KEY = 'reading-mode-lang';
  var CHOICES = ['auto', 'he', 'en'];

  /* ---------- מילון: מחרוזת מקור בעברית → אנגלית ---------- */
  var DICT = {
    /* סרגלים וכפתורים */
    'בית – חזרה לראש הספרייה (Alt+Home)': 'Home — back to the top of the library (Alt+Home)',
    'רמה אחת למעלה (Alt+↑)': 'One level up (Alt+↑)',
    'איתור ספר או מחבר בספריית אוצריא': 'Find a book or an author in the Otzaria library',
    'איתור ספר או מחבר ב': 'Find a book or an author in ',
    'ספריית אוצריא': 'Otzaria library',
    'וורד': 'Word',
    'פתוחים': 'Open',
    'אחרונים': 'Recent',
    'מעבר בין כרטיסים לעץ': 'Switch between cards and tree',
    'פתיחת קובץ וורד (DOCX) או טקסט מהמחשב': 'Open a Word (DOCX) or text file from this computer',
    'פתח קובץ…': 'Open file…',
    'פתח קובץ': 'Open file',
    'פתח קובץ וורד / טקסט…': 'Open a Word / text file…',
    'חזרה לספר': 'Back to the book',
    'כיוון גלילה: לצד / למטה': 'Scroll direction: sideways / down',
    'מסך נקי (F11)': 'Clean screen (F11)',
    'מסך נקי (Esc ליציאה)': 'Clean screen (Esc to exit)',
    'מסך נקי – לחזרה: Esc או שוב מהתפריט': 'Clean screen — to return: Esc or the menu again',
    'המסך הרגיל הוחזר': 'The normal screen is back',
    'יציאה ממסך נקי': 'Exit clean screen',
    'יציאה ממסך נקי (Esc)': 'Exit clean screen (Esc)',
    'לחזרה: Esc': 'To return: Esc',
    'הגדרות': 'Settings',
    'הגדרות התוסף': 'Plugin settings',
    'הגדרות מצב קריאה': 'Reading mode settings',
    'ניווט – תוכן עניינים': 'Navigation — table of contents',
    'הקודם': 'Previous',
    'הבא': 'Next',
    'העמוד הקודם': 'Previous page',
    'העמוד הבא': 'Next page',
    'מפרשים, קישורים וסימניות': 'Commentaries, links and bookmarks',
    'הסתרת ניקוד': 'Hide nikud',
    'פתח ספר זה בקורא הרגיל של אוצריא (באותו מקום)': 'Open this book in the normal Otzaria reader (same place)',
    'מספר טורים': 'Number of columns',
    'חיפוש בספר': 'Search in the book',
    'הקטן אות': 'Smaller font',
    'הגדל אות': 'Larger font',
    'ייצוא לקובץ וורד': 'Export to a Word file',
    'הוספת סימנייה כאן': 'Add a bookmark here',
    '+ סימנייה כאן (פסקה': '+ Bookmark here (paragraph ',
    'ספרייה / לשונית חדשה (Ctrl+T)': 'Library / new tab (Ctrl+T)',
    'לשונית חדשה – ספרייה (Ctrl+T)': 'New tab — library (Ctrl+T)',
    'כפתור + ללשונית חדשה (ספרייה)': '+ button for a new (library) tab',
    'התאם רוחב': 'Fit width',
    'כיווץ / הרחבה של החלונית': 'Collapse / expand the panel',
    'גרירה לשינוי הרוחב (לחיצה כפולה: איפוס)': 'Drag to change the width (double-click: reset)',
    'תוכן העניינים עבר לצד ימין': 'The table of contents moved to the right',
    'מצב קריאה': 'Reading mode',
    'מצב קריאה / קורא רגיל': 'Reading mode / normal reader',
    'קריאה בלשונית התוסף': 'Read in the plugin tab',
    'פתח בלשונית התוסף': 'Open in the plugin tab',
    'לשונית התוסף': 'plugin tab',
    'פתח במצב קריאה': 'Open in reading mode',
    'פתח בתוסף במצב קריאה': 'Open in the reading mode plugin',
    'פתח בתוסף שני טורים': 'Open in the Two Columns plugin',
    'פתח ספר זה בצורת הדף': 'Open this book in Page View',
    'פתח ספר זה ב״צורת הדף״ ↗': 'Open this book in Page View ↗',
    'פתח בתוסף ״שני טורים״ ↗': 'Open in the Two Columns plugin ↗',
    'פתח ספר זה בעיון הרגיל של אוצריא': 'Open this book in the normal Otzaria study view',
    'צורת הדף': 'Page View',
    'שני טורים': 'Two Columns',
    'פתיחה בתוסף ״צורת הדף״': 'Opening in the Page View plugin',
    'פתיחה בתוסף ״שני טורים״': 'Opening in the Two Columns plugin',
    'פתח ספר זה בצורת הדף ↗': 'Open this book in Page View ↗',
    'דף התוסף:': 'Plugin page: ',
    'קוד המקור': 'Source code',
    'בקשת הצטרפות': 'Join request',
    'מעוניינים לעזור בפיתוח?': 'Want to help with development?',
    'תנו כוכב לחיים אליעזר שלמה בגיטהאב': 'Give Haim Eliezer Shlomo a star on GitHub',
    'כוכב למפתח בגיטהאב': 'Star the developer on GitHub',
    '⭐ לדירוג התוסף בחנות': '⭐ Rate the plugin in the store',
    '⭐ לדירוג התוסף בחנות': '⭐ Rate the plugin in the store',

    /* מסך הפתיחה */
    'ספרים מהספרייה של אוצריא נפתחים במצב קריאה': 'Books from the Otzaria library open in reading mode',
    'בתוך הקורא הרגיל': 'inside the normal reader',
    'איך לפתוח את הספר?': 'How do I open the book?',
    'קורא ברירת מחדל:': 'Default reader: ',
    'קורא ברירת מחדל': 'Default reader',
    'קורא ברירת מחדל לכל ספר באוצריא': 'Default reader for every book in Otzaria',
    'להגדיר כקורא ברירת מחדל': 'Set as the default reader',
    'אף פעם': 'Never',
    'לשאול': 'Ask',
    'לשאול בפתיחת ספר': 'Ask when a book opens',
    'קורא ברירת המחדל פעיל באוצריא': 'The default reader is on in Otzaria',
    'קורא ברירת המחדל כבוי באוצריא': 'The default reader is off in Otzaria',
    'קורא ברירת המחדל כבוי (אף פעם)': 'The default reader is off (never)',
    'קורא ברירת המחדל הופעל – ספרים ייפתחו במצב קריאה': 'The default reader is on — books will open in reading mode',
    'נבחר, אך אינו זמין כרגע': 'Selected, but not available now',
    'בפתיחת ספר תישאלו באיזה קורא לפתוח': 'When a book opens you will be asked which reader to use',
    'הקורא הוגדר כברירת מחדל לכל ספר (אפשר לשנות בהגדרות)': 'The reader is now the default for every book (you can change this in Settings)',
    'קורא ברירת המחדל אינו זמין בגרסת אוצריא זו': 'The default reader is not available in this Otzaria version',
    'לא ניתן לבדוק מצב (נדרשת אוצריא 0.9.98 ומעלה)': 'Cannot check the state (Otzaria 0.9.98 or newer is needed)',
    'לא ניתן להגדיר קורא ברירת מחדל:': 'Cannot set the default reader: ',
    'עדיין לא נפתחו ספרים.': 'No books are open yet.',
    'לחיצה כפולה פותחת מיד.': 'A double-click opens at once.',
    'אין כרגע ספרי טקסט פתוחים באוצריא.': 'No text books are open in Otzaria right now.',
    'נפתח כברירת מחדל בספרייה ולא בספר הפתוח': 'Opens in the library by default, not in the open book',

    /* ספרייה */
    'טוען את הספרייה…': 'Loading the library…',
    'טוען…': 'Loading…',
    'מחפש…': 'Searching…',
    'לא נמצאו תוצאות': 'No results found',
    'לא נמצאו תוצאות.': 'No results found.',
    'אין ספרים בתיקייה זו': 'No books in this folder',
    'פריטים': 'items',
    'טעינת הספרייה נכשלה': 'Loading the library failed',

    /* תפריטים ופעולות */
    'מעבר לעמוד': 'Go to page',
    'מעבר לעמוד (Ctrl+G)': 'Go to page (Ctrl+G)',
    'מעבר לעמוד… (Ctrl+G)': 'Go to page… (Ctrl+G)',
    'מעבר לעמוד:': 'Go to page: ',
    'מעבר': 'Go',
    'מיקום בספר': 'Position in the book',
    '– לחצו למעבר': '— click to go',
    'בחירת הכול': 'Select all',
    'העתקה': 'Copy',
    'קישור': 'link',
    'סגור': 'Close',
    'סגירה': 'Close',
    'הבנתי': 'Got it',
    'רענון': 'Refresh',
    '↻ רענון': '↻ Refresh',
    'נקה רשימה': 'Clear the list',
    'הצג עוד': 'Show more',
    'חיפוש': 'Search',
    'ניווט': 'Navigation',
    'פסקאות': 'Paragraphs',
    'כותרות': 'Headings',
    'מפרשים': 'Commentaries',
    'קישורים': 'Links',
    'סימניות': 'Bookmarks',
    'תוכן עניינים': 'Table of contents',
    'מפרשים · סימניות · חיפוש': 'Commentaries · Bookmarks · Search',
    'מפרשים, סימניות וחיפוש בספרייה בחלונית אחת': 'Commentaries, bookmarks and library search in one panel',
    'טוען מפרשים…': 'Loading commentaries…',
    'טוען קישורים…': 'Loading links…',
    'אין סימניות.': 'No bookmarks.',
    'לא נמצא תוכן': 'No content found',
    'לא נמצאו תוצאות בספר.': 'No results in the book.',
    'אין תוכן עניינים לספר זה.': 'This book has no table of contents.',
    'אין כותרות בספר זה.': 'This book has no headings.',
    'לא נמצאו כותרות מתאימות.': 'No matching headings.',
    'סינון תוכן העניינים': 'Filter the table of contents',
    'חיפוש בתוך הספר (Enter)': 'Search inside the book (Enter)',
    'חיפוש טקסט בכל הספרייה…': 'Search text in the whole library…',
    'הדגשת מילות החיפוש בתוך הטקסט': 'Highlight the search words in the text',
    'החלוקה לעמודים עדיין מתבצעת; אפשר לנווט בינתיים לפי תוכן העניינים או הסרגל.': 'The pages are still being laid out. For now you can move with the table of contents or the slider.',
    'החלוקה לעמודים מתחילה במקום הקריאה – אפשר לקרוא מיד, והעמודים הקודמים מסודרים ברקע': 'Page layout starts at the reading position — you can read at once, and the earlier pages are arranged in the background',
    'החלוקה לעמודים נמשכת – אפשר לעבור לעמוד שכבר סודר.': 'The page layout continues — you can move to a page that is ready.',

    /* מצב קריאה */
    'מסדר עמודים': 'Laying out pages',
    'מסדר עמודים…': 'Laying out pages…',
    'מסדר את העמודים הקודמים…': 'Laying out the earlier pages…',
    'גלילה לצד': 'Scrolling sideways',
    'גלילה למטה': 'Scrolling down',
    'מעבר לגלילה לצד': 'Switch to sideways scrolling',
    'מעבר לגלילה למטה': 'Switch to scrolling down',
    'מספר טורים…': 'Number of columns…',
    'לצד': 'Sideways',
    'למטה': 'Down',
    'ספר': 'book',
    'עמוד': 'Page',
    'מתוך': 'of',
    'עמוד …': 'Page …',
    'טורים ·': 'columns · ',
    'טורים)': 'columns)',
    'הספר הפעיל ·': 'Active book · ',
    'סגור': 'Close',

    /* הגדרות */
    'דפדוף בכל לחיצה': 'Paging on every click',
    'עמוד אחד (טור)': 'One page (column)',
    'מרווח שלם': 'A whole spread',
    'כיוון גלילה': 'Scroll direction',
    'למטה (עם קו דק בין העמודים)': 'Down (with a thin line between pages)',
    'מספר טורים (אפשר להקליד מספר)': 'Number of columns (you can type a number)',
    'שורות בכל עמוד (0 = לפי גודל החלון; לכל היותר מה שנכנס בחלון)': 'Lines per page (0 = by window size; at most what fits in the window)',
    'שמות קדושים': 'Sacred names',
    'ללא שינוי': 'No change',
    'כל השמות': 'All names',
    'הוי״ה בלבד': 'The Four-Letter Name only',
    'אופן ההצגה': 'Display form',
    'כינוי (יקוק, אלקים…)': 'Substitute (Y K V K, Elokim…)',
    'מקפים (י-ה-ו-ה)': 'Dashes (Y-H-V-H)',
    'הסתרת "א-ל" גם ללא ניקוד': 'Hide "El" even without nikud',
    'כפתורי דפדוף שקופים בצדדים': 'Transparent paging buttons at the sides',
    'הצעה לשלוח דיווח קריסה (באישורך)': 'Offer to send a crash report (with your approval)',
    'כפתורי דפדוף חצי-שקופים בשני הצדדים': 'Half-transparent paging buttons on both sides',
    'סינון תוספים מרשימת הפתוחים': 'Filter plugins out of the Open list',
    'קישורים קצרים ולחיצים ב„מה חדש“': 'Short, clickable links in "What is new"',
    'הדרכה קצרה על הדפדוף בראש ההגדרות': 'A short paging guide at the top of Settings',
    'מספר הטורים כעת:': 'Columns now: ',
    'שמות קדושים כעת:': 'Sacred names now: ',
    'כיוון הגלילה כעת:': 'Scroll direction now: ',
    'קורא ברירת מחדל כעת:': 'Default reader now: ',
    'שפת ממשק': 'Interface language',
    'לפי אוצריא (ברירת מחדל)': 'Follow Otzaria (default)',
    'עברית': 'Hebrew',

    /* דיווחים */
    'שליחת דיווח': 'Send a report',
    'שליחת הדיווח': 'Send the report',
    'שליחת דיווח על התוסף': 'Send a report about the plugin',
    'תקלה': 'Bug',
    'הצעה / אחר': 'Suggestion / other',
    'תיאור קצר מ-150 תווים': 'A short description, up to 150 characters',
    'מה קרה? באיזה ספר ומה ציפיתם שיקרה?': 'What happened? In which book, and what did you expect?',
    'הפניות ששלחתי': 'My reports',
    'הפניות ששלחתם מהתוסף': 'Reports you sent from the plugin',
    'הפנייה ששלחתם': 'The report you sent',
    'עדיין לא נשלחו פניות מהמכשיר הזה.': 'No reports were sent from this device yet.',
    '(בלי כותרת)': '(no title)',
    'נפתח בגיט': 'Opened on GitHub',
    'הועבר לאוצריא — נשלח כשאוצריא מחוברת לרשת (או נאסף ע״י תוכנת הגמ״ח), ומשם עובר לגיט': 'Passed to Otzaria — it is sent when Otzaria is online (or collected by the Gemach program), and from there it goes to GitHub',
    'לתשובה — הגיבו בגיט, או שלחו פנייה חדשה מתוקנת מהתוסף. מייל חוזר אינו מגיע לגיט.': 'To answer — reply on GitHub, or send a new, corrected report from the plugin. A reply by email does not reach GitHub.',
    '↗ הפנייה והתגובות עליה בגיט': '↗ The report and the replies on GitHub',
    'פנייה #': 'report #',
    ' — פתוחה': ' — open',
    ' — טופלה ונסגרה': ' — handled and closed',
    '(טופל)': '(handled)',
    'הדיווח נשלח – תודה!': 'The report was sent — thank you!',
    'הדיווח נשמר וישלח כשיהיה חיבור': 'The report was saved and will be sent when there is a connection',
    'הדיווח בוטל': 'The report was cancelled',
    'כתבו קודם את תוכן הדיווח': 'Write the report content first',
    'לא ניתן לשלוח: ': 'Cannot send: ',
    'לא זמין': 'Not available',
    'שליחת דיווח דרך אוצריא מתוך ההגדרות': 'Send a report through Otzaria from Settings',

    /* הודעות מערכת */
    'שגיאה': 'Error',
    'שגיאה: ': 'Error: ',
    'לא ניתן: ': 'Cannot: ',
    'לא ניתן לשנות: ': 'Cannot change: ',
    'לא ניתן להחליף: ': 'Cannot switch: ',
    'לא ניתן לפתוח את הקובץ': 'Cannot open the file',
    'לא ניתן לפתוח את הקובץ: ': 'Cannot open the file: ',
    'שגיאה בטעינת הספר: ': 'Error loading the book: ',
    'הייצוא נכשל: ': 'The export failed: ',
    'השמירה בוטלה': 'The save was cancelled',
    'הסימנייה נוספה': 'The bookmark was added',
    'כבר קיימת סימנייה כאן': 'A bookmark already exists here',
    'פתחו ספר קודם': 'Open a book first',
    'פתחו ספר.': 'Open a book.',
    'הוי"ה בלבד': 'The Four-Letter Name only',
    'סרגל הקורא': 'Reader toolbar',
    'לא ניתנים להסתרה כאן: כפתורים בשדות החיפוש; קיצורי מקלדת (אפשר לבטל בהגדרות אוצריא ← קיצורי מקשים)': 'Cannot be hidden here: buttons in search fields; keyboard shortcuts (they can be turned off in Otzaria Settings → Keyboard shortcuts)',
    'חד בדרא, המפתח הראשי, השהה את עבודתו — הפיתוח ממשיך 🙏': 'Had Bedara, the lead developer, has paused his work — development continues 🙏',
    'חד בדרא, המפתח הראשי של התוסף, השהה את עבודתו, כי היא גזלה מזמן הלימוד. הפיתוח לא נעצר: חיים אליעזר שלמה הצטרף להמשך הפיתוח, ושמו נוסף לשם המפתח של התוסף. ברכות ותודה רבה לו! ומי שעוד רוצה לעזור בפיתוח — מוזמן, הקישורים כאן.': 'Had Bedara, the lead developer of the plugin, has paused his work because it took time away from study. Development has not stopped: Haim Eliezer Shlomo has joined to continue it, and his name was added to the developer name of the plugin. Many thanks to him! Anyone else who wants to help with development is welcome; the links are here.',
    '⭐ תנו כוכב לחיים אליעזר שלמה בגיטהאב': '⭐ Give Haim Eliezer Shlomo a star on GitHub',
    'לחיצה על פסקה בטקסט בוחרת אותה.': 'Click a paragraph in the text to select it.',
    'פתיחת המקור בלשונית': 'Open the source in a tab',
    'מחק': 'Delete',
    'בחרו ספר בספרייה כדי לראות תצוגה מקדימה ולפתוח אותו בקורא וורד.': 'Choose a book in the library to preview it and open it in the Word reader.',
    'אין ספר פתוח': 'No book is open',
    'לא נמצא ספר פתוח': 'No open book was found',
    'המסמך ריק': 'The document is empty',
    'לא התקבל תוכן הקובץ': 'The file content was not received',
    'לא נמצא תוכן במסמך': 'No content was found in the document',
    'קובץ וורד פגום': 'The Word file is damaged',
    'לא נמצא טקסט בספר «': 'No text was found in the book «',
    'טוען את «': 'Loading «',
    'פותח את «': 'Opening «',
    '» אינו מותקן': '» is not installed',
    'יש לפתוח את התוסף מתוך אוצריא': 'Open the plugin from inside Otzaria',
    'לא נמצא טקסט בספר זה במצב קריאה — הספר נפתח בקורא הרגיל': 'No text was found for this book in reading mode — the book opened in the normal reader',
    'מצב קריאה – אירעה שגיאה': 'Reading mode — an error occurred',
    'לשלוח למפתחת דיווח קריסה (הודעת השגיאה, גרסת התוסף והספר הפתוח, בלי מידע אישי)? אפשר לכבות הצעה זו בהגדרות.': 'Send the developer a crash report (the error message, the plugin version and the open book, with no personal information)? You can turn this offer off in Settings.',
    'בעמוד הפתיחה של "שני טורים" בחרו את הספר מבין הספרים הפתוחים': 'On the Two Columns start page, choose the book from the open books',
    'לא נמצאה תוצאה': 'No result was found',

    /* ייצוא */
    'ייצוא הספר הפעיל לקובץ וורד': 'Export the active book to a Word file',
    'מכין קובץ וורד…': 'Preparing the Word file…',
    'קובץ הוורד נוצר (': 'The Word file was created (',
    'שמירת קובץ וורד': 'Save a Word file',
    'שמור בשם': 'Save as',
    'הפורמט .': 'The format .',
    'אינו נתמך – שמרו כ-DOCX או TXT': 'is not supported — save it as DOCX or TXT',
    'יוצא בתוסף "מצב קריאה" לאוצריא · הורדה:': 'Exported from the "Reading mode" plugin for Otzaria · Download:',

    /* מה חדש / כפתורים / אודות / קרדיטים */
    'מה חדש': 'What is new',
    'מה חדש ב': 'What is new in ',
    'כפתורים באוצריא': 'Buttons in Otzaria',
    'כפתורים באוצריא…': 'Buttons in Otzaria…',
    'חדש: בוחרים אילו כפתורים יופיעו.': 'New: you choose which buttons appear.',
    'התוסף לא מוסיף כפתורים מחוץ לדף שלו.': 'The plugin adds no buttons outside its own page.',
    'מתג דלוק — הכפתור מוצג באוצריא. כיבוי מסתיר אותו מיד; ההרשאות נשארות כמו שהן.': 'A switch that is on means the button shows in Otzaria. Turning it off hides it at once; the permissions stay as they are.',
    'אפשר לאשר את ההרשאות ולבחור רק חלק מהכפתורים. מתג דלוק — הכפתור מוצג; כיבוי מסתיר אותו מיד.': 'You can approve the permissions and keep only some of the buttons. A switch that is on means the button shows; turning it off hides it at once.',
    'אפשר לאשר את ההרשאות ולהשאיר רק חלק מהכפתורים שהתוסף מוסיף לאוצריא — בהגדרות התוסף ← „כפתורים באוצריא“.': 'You can approve the permissions and keep only some of the buttons the plugin adds to Otzaria — in the plugin settings ← "Buttons in Otzaria".',
    'אין פירוט נוסף.': 'No further details.',
    'הפיתוח מושהה 🙏': 'Development is paused 🙏',
    'הפיתוח מושהה עד כמאי 2027 – דיווחים ממשיכים להתקבל': 'Development is paused until about May 2027 — reports are still received',
    'יומן שינויים': 'Changelog',
    'אודות · מצב קריאה': 'About · Reading mode',
    'מבוסס חלקית על תוסף "שני טורים"': 'Partly based on the "Two Columns" plugin',
    'כל הזכויות שמורות': 'All rights reserved',
    '© כל הזכויות שמורות — מצב קריאה, תוסף לאוצריא מאת Hadabadra, חיים אליעזר שלמה': '© All rights reserved — Reading mode, a plugin for Otzaria by Hadabadra, Haim Eliezer Shlomo',
    'שם המפתח: Hadabadra': 'Developer: Hadabadra',
    'שם המפתח באנגלית: Hadabadra.': 'Developer name in English: Hadabadra.',
    '· אוצריא': ' · Otzaria',
    'אוצריא': 'Otzaria',
    'תוסף': 'plugin',
    'מסמך': 'document',
    'כן': 'Yes',
    'פעיל: ספרים נפתחים במצב קריאה בתוך הקורא הרגיל': 'On: books open in reading mode inside the normal reader',
    'כבוי: ספרים נפתחים בעיון הרגיל של אוצריא': 'Off: books open in the normal Otzaria study view',
    'לחצן ימני מלא אינו זמין במצב קריאה – לתפריט המלא חזרו לקורא הרגיל.': 'The full right-click menu is not available in reading mode — to get the full menu, return to the normal reader.',
    'חזרה לקורא הרגיל': 'Back to the normal reader',
    'הקובץ ריק': 'The file is empty',
    'אפשר גם: Home / End לתחילת הספר ולסופו.': 'You can also use Home / End for the beginning and end of the book.',
    'אפשר להתקין אותו מחנות התוספים של אוצריא. לפתוח את דף התוסף בחנות?': 'You can install it from the Otzaria plugin store. Open the plugin page in the store?',
    'לפתוח את כל ההגדרות בחלונית התוסף?': 'Open all settings in the plugin panel?',
    'לפתוח במצב קריאה (טורים נגללים) בתוך הקורא הרגיל?\n\nאישור – מצב קריאה בקורא הרגיל\nביטול – אפשרויות נוספות': 'Open in reading mode (scrolling columns) inside the normal reader?\n\nConfirm — reading mode in the normal reader\nCancel — more options',
    'לפתוח בקורא הרגיל של אוצריא, במצב רגיל?\n\nאישור – קורא רגיל\nביטול – קריאה בלשונית התוסף': 'Open in the normal Otzaria reader, in the normal study view?\n\nConfirm — normal reader\nCancel — read in the plugin tab',
    'הספר פתוח בקורא הרגיל של אוצריא, ולכן מצב קריאה אינו פעיל בו כרגע. כדי שמצב קריאה יפעל בתוך הקורא הרגיל יש להפעיל "קורא ברירת מחדל" (בהגדרות התוסף או בתפריט החץ שליד הלחצן).': 'The book is open in the normal Otzaria reader, so reading mode is not active in it right now. To make reading mode work inside the normal reader, turn on "Default reader" (in the plugin settings or in the arrow menu beside the button).',
    'הספר פתוח בקורא הרגיל של אוצריא, ולכן מצב קריאה אינו פעיל בו כרגע. כדי שמצב קריאה יפעל בתוך הקורא הרגיל יש להפעיל "קורא ברירת מחדל" (בהגדרות התוסף או בתפריט החץ שליד הלחצן).\n\nלפתוח את הספר בחלונית של התוסף?': 'The book is open in the normal Otzaria reader, so reading mode is not active in it right now. To make reading mode work inside the normal reader, turn on "Default reader" (in the plugin settings or in the arrow menu beside the button).\n\nOpen the book in the plugin panel?'
  };

  /* תרגומי HTML מלאים לפסקאות עם תגיות (data-i18n) */
  var BLOCKS = {
    helloText: 'Books from the Otzaria library open in reading mode <b>inside the normal reader</b> (when the default reader is on). You do not need to open this tab to read.<br>The "Reading mode" button in the book toolbar switches between reading mode and the normal study view, and the arrow beside it opens a menu (clean screen, columns, scroll direction, go to page, read in the plugin tab).',
    setHelp: '<b>Paging:</b> the arrows in the top bar, the ← / → keys, PageUp / PageDown, the space bar or the wheel — each press moves one step, as set in "Paging on every click" below (one column or a whole spread).<br><b>Go to page:</b> click "Page" in the bottom bar or press Ctrl+G. Page numbers also appear next to the table-of-contents headings.<br><b>In the Otzaria bar:</b> the "Reading mode" button switches to the normal reader and back; the arrow beside it opens a menu: clean screen, scroll direction, number of columns, go to page and a report. Font size — with the + / − buttons of Otzaria.',
    about: '<b>About · Reading mode</b> · version ',
    setReportLabel: '<b>Send a report</b> (a bug, a suggestion or a question) — it is sent through Otzaria to the plugin developer, after you approve in the Otzaria window'
  };

  /* תבניות: מחרוזות עם מספרים או שמות משתנים */
  var PATTERNS = [
    [/^עמוד (\d+) מתוך (\d+)$/, 'Page $1 of $2'],
    [/^עמוד (\d+)$/, 'Page $1'],
    [/^עמוד (\d+) מתוך (\d+)\s*$/, 'Page $1 of $2'],
    [/^מסדר עמודים (\d+)%$/, 'Laying out pages $1%'],
    [/^(\d+) פריטים$/, function (m, a) { return a + (a === '1' ? ' item' : ' items'); }],
    [/^טוען את «(.+)»$/, 'Loading «$1»'],
    [/^פותח את «(.+)»$/, 'Opening «$1»'],
    [/^גרסה (.+)$/, 'Version $1'],
    [/^· גרסה (.+)$/, ' · version $1'],
    [/^יומן שינויים · גרסה (.+)$/, 'Changelog · version $1'],
    [/^קובץ הוורד נוצר \((\d+) טורים\)$/, 'The Word file was created ($1 columns)'],
    [/^הצג עוד \((\d+)\)$/, 'Show more ($1)'],
    [/^הפורמט \.(\w+) אינו נתמך – שמרו כ-DOCX או TXT$/, 'The format .$1 is not supported — save it as DOCX or TXT'],
    [/^אין (מפרשים|קישורים) על הפסקה (\d+)\.$/, function (m, a, n) { return 'No ' + (a === 'מפרשים' ? 'commentaries' : 'links') + ' on paragraph ' + n + '.'; }],
    [/^כל ה(מפרשים|קישורים) \((\d+)\)$/, function (m, a, n) { return 'All ' + (a === 'מפרשים' ? 'commentaries' : 'links') + ' (' + n + ')'; }],
    [/^\+ סימנייה כאן \(פסקה (\d+)\)$/, '+ Add bookmark here (paragraph $1)'],
    [/^(\d+\+?) תוצאות$/, '$1 results'],
    [/^כיוון גלילה: (לצד|למטה) – לחצו למעבר (לצד|למטה)$/, function (m, a) { return a === 'לצד' ? 'Scroll direction: sideways — click to scroll down' : 'Scroll direction: down — click to scroll sideways'; }],
    [/^מה חדש במצב קריאה (.+)$/, 'What is new in Reading mode $1'],
    [/^לא ניתן להגדיר קורא ברירת מחדל: (.+)$/, function (m, a) { return 'Cannot set the default reader: ' + t(a); }],
    [/^לא נמצא טקסט בספר «(.+)»\. נסו לפתוח אותו בקורא הרגיל של אוצריא$/, 'No text was found in the book «$1». Try opening it in the normal Otzaria reader'],
    [/^([\d,]+) פסקאות$/, '$1 paragraphs'],
    [/^מעבר לגלילה (לצד|למטה)$/, function (m, a) { return a === 'לצד' ? 'Switch to sideways scrolling' : 'Switch to scrolling down'; }],
    [/^(.+) – לחצו למעבר$/, '$1 — click to go'],
    [/^נארז: (.+)$/, 'Packaged: $1'],
    [/^(\d+) מתוך (\d+)$/, '$1 of $2'],
    [/^התוסף ״(.+)״ אינו מותקן$/, function (m, a) { return 'The plugin «' + t(a) + '» is not installed'; }],
    [/^קורא ברירת מחדל: (.+) \(לחצו להחלפה\)$/, function (m, a) { return 'Default reader: ' + t(a) + ' (click to switch)'; }],
    [/^קורא ברירת מחדל: (.+)$/, function (m, a) { return 'Default reader: ' + t(a); }],
    [/^כיוון הגלילה כעת: (לצד|למטה)\.\n\nלהחליף ל(לצד|למטה)\?  \(ביטול = להמשיך\)$/, function (m, a, b) { return 'Scroll direction now: ' + t(a) + '.\n\nSwitch to ' + t(b) + '?  (Cancel = continue)'; }],
    [/^מספר הטורים כעת: (\d+)\.\n\nלהגדיל ל-(\d+)\?  \(אישור חוזר מגדיל שוב, ביטול = להמשיך\)$/, 'Columns now: $1.\n\nIncrease to $2?  (Confirm again to increase more; Cancel = continue)'],
    [/^מספר הטורים כעת: (\d+)\.\n\nלהקטין ל-(\d+)\?  \(אישור חוזר מקטין שוב, ביטול = להמשיך\)$/, 'Columns now: $1.\n\nDecrease to $2?  (Confirm again to decrease more; Cancel = continue)'],
    [/^שמות קדושים כעת: (.+)\.\n\nלהחליף ל"(.+)"\?  \(ביטול = להמשיך\)$/, function (m, a, b) { return 'Sacred names now: ' + t(a) + '.\n\nSwitch to "' + t(b) + '"?  (Cancel = continue)'; }],
    [/^קורא ברירת מחדל כעת: (.+)\.\n\nלהחליף ל"(.+)"\?  \(ביטול = להמשיך\)$/, function (m, a, b) { return 'Default reader now: ' + t(a) + '.\n\nSwitch to "' + t(b) + '"?  (Cancel = continue)'; }],
    [/^אוצריא שלך(?: \(גרסה (.+)\))? לא מכירה את reader\.setDefaultTextReader – ייתכן שהיא קיימת רק בבנייה מענף dev$/, function (m, v) { return 'Your Otzaria' + (v ? ' (version ' + v + ')' : '') + ' does not know reader.setDefaultTextReader — it may exist only in a build from the dev branch'; }],
    [/^· אוצריא (.+)$/, ' · Otzaria $1'],
    [/^מתוך (\d+)$/, 'of $1'],
    [/^הספר הפעיל · פתח במצב קריאה$/, 'Active book · Open in reading mode'],
    [/^דף התוסף: (.+)$/, 'Plugin page: $1'],
    [/^(שגיאה בטעינת הספר|שגיאה|לא ניתן לשנות|לא ניתן להחליף|לא ניתן לשלוח|לא ניתן לפתוח את הקובץ|לא ניתן|הייצוא נכשל): ([\s\S]+)$/, function (m, a, b) {
      var P = { 'שגיאה בטעינת הספר': 'Error loading the book', 'שגיאה': 'Error', 'לא ניתן לשנות': 'Cannot change', 'לא ניתן להחליף': 'Cannot switch', 'לא ניתן לשלוח': 'Cannot send', 'לא ניתן לפתוח את הקובץ': 'Cannot open the file', 'לא ניתן': 'Not possible', 'הייצוא נכשל': 'Export failed' };
      return P[a] + ': ' + t(b);
    }],
    [/^· #(\d+) \(טופל\)$/, '· #$1 (handled)'],
    [/^· פנייה #(\d+) — פתוחה$/, '· report #$1 — open'],
    [/^· פנייה #(\d+) — טופלה ונסגרה$/, '· report #$1 — handled and closed']
  ];

  /* ---------- מצב ---------- */
  var CHOICE = 'auto';
  var LANG = 'he';
  var BOOT = null;      // שפת אוצריא מ-plugin.boot
  var observer = null;
  /* רק התוכן עצמו (שמות ספרים, כותרות, טקסט, מפרשים) נשאר בעברית; ההודעות והכפתורים שסביבו מתורגמים */
  var CONTENT_SEL = '#scroller,#strip,.nvt,.nvx,.nvs,.tocr,.cm .tx,.cm .rf,.nm,.lb2:not(.rowtx),.cover,.prev h2,.tab>.t,select option:not([value=""]),[data-i18n-skip],script,style,[contenteditable]';

  function readChoice() {
    var v = null;
    try { v = localStorage.getItem(KEY); } catch (e) {}
    if (v === 'he' || v === 'en' || v === 'auto') return v;
    // העדפה קודמת (he/en) נשמרת כבחירה מפורשת
    return 'auto';
  }
  function normalize(v) { return /^en/i.test(String(v || '')) ? 'en' : 'he'; }

  function t(s) {
    if (LANG !== 'en' || s == null) return s;
    var str = String(s);
    var key = str.trim();
    if (!key || !/[\u05D0-\u05EA]/.test(key)) return s;
    if (DICT[key]) return str.replace(key, DICT[key]);
    for (var i = 0; i < PATTERNS.length; i++) {
      var p = PATTERNS[i], m = key.match(p[0]);
      if (!m) continue;
      var out = typeof p[1] === 'function' ? p[1].apply(null, m) : key.replace(p[0], p[1]);
      if (out && out !== key) return str.replace(key, out);
      if (typeof p[1] === 'function') return str.replace(key, out);
    }
    return s;
  }

  function trBlocks(root) {
    if (LANG !== 'en' || !root || !root.querySelectorAll) return;
    var list = [];
    if (root.matches && root.matches('[data-i18n]')) list.push(root);
    root.querySelectorAll('[data-i18n]').forEach(function (el) { list.push(el); });
    list.forEach(function (el) {
      var key = el.getAttribute('data-i18n');
      var html = BLOCKS[key];
      if (!html || el.dataset.i18nDone === key) return;
      el.dataset.i18nDone = key;
      if (key === 'about') {   // "אודות" כולל מספר גרסה שמתווסף אחר כך
        el.innerHTML = html + (el.textContent.match(/[\d]+\.[\d]+\.[\d]+/) || [''])[0];
        return;
      }
      if (key === 'setHelp' && el.textContent.indexOf('בסרגל אוצריא') < 0) html = html.replace(/<br><b>In the Otzaria bar.*$/, '');
      el.innerHTML = html;
    });
  }

  function translateRoot(root) {
    if (LANG !== 'en' || !root) return;
    var ATTRS = ['title', 'placeholder', 'aria-label', 'label'];
    try {
      if (root.nodeType === 3) {
        var p = root.parentElement;
        if (!p || (p.closest && p.closest(CONTENT_SEL))) return;
        var nv = t(root.nodeValue);
        if (nv !== root.nodeValue) root.nodeValue = nv;
        return;
      }
      if (root.nodeType !== 1) return;
      if (root.closest && root.closest(CONTENT_SEL)) return;
      ATTRS.forEach(function (a) {
        var v = root.getAttribute && root.getAttribute(a);
        if (v) { var n = t(v); if (n !== v) root.setAttribute(a, n); }
      });
      trBlocks(root);
      var walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT | NodeFilter.SHOW_ELEMENT);
      var n;
      while ((n = walker.nextNode())) {
        if (n.nodeType === 1) {
          if (n.matches && n.matches(CONTENT_SEL)) continue;
          ATTRS.forEach(function (a) {
            var v = n.getAttribute && n.getAttribute(a);
            if (v) { var x = t(v); if (x !== v) n.setAttribute(a, x); }
          });
          continue;
        }
        if (!n.nodeValue || !n.nodeValue.trim()) continue;
        var pe = n.parentElement;
        if (pe && pe.closest && pe.closest(CONTENT_SEL)) continue;
        var tv = t(n.nodeValue);
        if (tv !== n.nodeValue) n.nodeValue = tv;
      }
    } catch (e) { /* תרגום לא שובר את התוסף */ }
  }

  function applyEnglish() {
    LANG = 'en';
    try {
      document.documentElement.setAttribute('lang', 'en');
      document.documentElement.setAttribute('dir', 'ltr');
      document.documentElement.setAttribute('data-ui-lang', 'en');
      if (document.title) document.title = t(document.title);
      translateRoot(document.body);
      try { if (typeof window.__readingI18nHost === 'function') window.__readingI18nHost(); } catch (e) {}
      if (!observer && typeof MutationObserver !== 'undefined') {
        observer = new MutationObserver(function (muts) {
          for (var i = 0; i < muts.length; i++) {
            var m = muts[i];
            if (m.type === 'attributes') {
              var a = m.attributeName;
              var v = m.target.getAttribute && m.target.getAttribute(a);
              if (v) { var nv = t(v); if (nv !== v) m.target.setAttribute(a, nv); }
            } else if (m.type === 'characterData') translateRoot(m.target);
            else for (var j = 0; j < m.addedNodes.length; j++) translateRoot(m.addedNodes[j]);
          }
        });
        observer.observe(document.body, { childList: true, subtree: true, characterData: true, attributes: true, attributeFilter: ['title','placeholder','aria-label','label'] });
      }
    } catch (e) { /* נשארים עברית */ }
  }

  function applyHebrew() {
    LANG = 'he';
    try {
      document.documentElement.setAttribute('lang', 'he');
      document.documentElement.setAttribute('dir', 'rtl');
      document.documentElement.removeAttribute('data-ui-lang');
    } catch (e) {}
  }

  /* ---------- זיהוי שפת אוצריא (רק ב-auto) ---------- */
  function hostLangSync() {
    if (BOOT) return normalize(BOOT);
    if (window.Otzaria) {
      // אוצריא בלי app.getLocale: ברירת המחדל שלה עברית
      return 'he';
    }
    return normalize(navigator.language);   // תצוגה מקדימה בדפדפן
  }

  function detectAndApply() {
    if (CHOICE === 'he') { applyHebrew(); return; }
    if (CHOICE === 'en') { applyEnglish(); return; }
    var haveOtz = !!window.Otzaria;
    applyLanguage(hostLangSync());
    if (!BOOT && haveOtz && window.Otzaria.call) {
      try {
        Promise.resolve(window.Otzaria.call('app.getLocale')).then(function (res) {
          var d = (res && res.data !== undefined) ? res.data : res;
          var l = (d && (d.locale || d.language)) || (typeof d === 'string' ? d : null);
          if (l && CHOICE === 'auto') applyLanguage(normalize(l));
        }).catch(function () {});
      } catch (e) {}
    }
  }

  function applyLanguage(code) {
    if (CHOICE !== 'auto' && CHOICE !== code) return;
    if (code === 'en') applyEnglish(); else applyHebrew();
    paintSelect();
  }

  /* ---------- בחירה ---------- */
  function setChoice(v) {
    if (CHOICES.indexOf(v) < 0) v = 'auto';
    var wasEn = document.documentElement.getAttribute('data-ui-lang') === 'en' &&
      document.documentElement.getAttribute('lang') === 'en';
    CHOICE = v;
    try { localStorage.setItem(KEY, v); } catch (e) {}
    var target = v === 'auto' ? hostLangSync() : v;
    if (target === 'en') { applyEnglish(); paintSelect(); return; }
    if (wasEn) {
      // חזרה מעברית: התרגום שינה את ה-DOM במקום, ולכן טעינה אחת. הבחירה כבר
      // שמורה, ולכן בטעינה הבאה אין תרגום ואין טעינה נוספת — אין לופ.
      LANG = 'he';   // תפריט הלחצן וכותרת הלשונית אצל אוצריא חוזרים לעברית לפני הטעינה
      try { if (window.__readingI18nHost) window.__readingI18nHost(true); } catch (e) {}
      try { location.reload(); return; } catch (e) {}
    }
    applyHebrew();
    paintSelect();
  }

  function choiceLabel(v) {
    if (v === 'he') return LANG === 'en' ? 'Hebrew' : 'עברית';
    if (v === 'en') return 'English';
    return LANG === 'en' ? 'Follow Otzaria (default)' : 'לפי אוצריא (ברירת מחדל)';
  }

  /* הפקד היחיד: בחירה בשלוש דרכים, מסומן ב-data-i18n-skip כדי לא לתרגם אותו */
  function paintSelect() {
    var sel = document.getElementById('uiLangSelect');
    if (!sel) return;
    var opts = sel.querySelectorAll('option');
    for (var i = 0; i < opts.length; i++) opts[i].textContent = choiceLabel(opts[i].value);
    sel.value = CHOICE;
    sel.setAttribute('aria-label', LANG === 'en' ? 'Interface language' : 'שפת ממשק');
  }

  function boot() {
    CHOICE = readChoice();
    detectAndApply();
    if (document.body) paintSelect();
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();

  /* plugin.boot נותן את שפת אוצריא בלי קריאה נוספת */
  try {
    if (window.Otzaria && typeof window.Otzaria.on === 'function') {
      window.Otzaria.on('plugin.boot', function (p) {
        var l = p && p.app && (p.app.language || p.app.locale);
        if (l) { BOOT = l; if (CHOICE === 'auto') applyLanguage(normalize(l)); }
      });
    }
  } catch (e) {}

  /* תוכן הספר נשאר מימין לשמאל גם כשהממשק באנגלית */
  try {
    var st = document.createElement('style');
    st.id = 'i18n-content-rtl';
    st.textContent = 'html[data-ui-lang="en"] #rPrev svg,html[data-ui-lang="en"] #rNext svg{transform:scaleX(-1)}' +
      'html[data-ui-lang="en"] #scroller,html[data-ui-lang="en"] #strip,html[data-ui-lang="en"] .nvt,html[data-ui-lang="en"] .nvr,html[data-ui-lang="en"] .tocr,html[data-ui-lang="en"] .nvs,html[data-ui-lang="en"] .cm{direction:rtl}' +
      'html[data-ui-lang="en"] #cll ul,html[data-ui-lang="en"] .hbf-b ul{direction:rtl}' +   // יומן השינויים נשאר בעברית
      'html[data-ui-lang="en"] .hbf-box,html[data-ui-lang="en"] .hbrh-ov,html[data-ui-lang="en"] .hbf-card{ direction:ltr }';
    (document.head || document.documentElement).appendChild(st);
  } catch (e) {}

  window.READING_I18N = {
    get choice() { return CHOICE; },
    get lang() { return LANG; },
    setChoice: setChoice,
    t: t,
    repaint: paintSelect
  };
})();
