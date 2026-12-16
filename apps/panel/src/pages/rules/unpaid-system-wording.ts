/**
 * The system wording of unpaid-order reminders: the default reminder and follow-up text of every
 * buyer language, as the backend sends them when a stage has no text of its own
 * (`CsDeterministicMessages.ts`: `getDefaultUnpaidOrderReminderTemplate` and
 * `getDefaultUnpaidOrderFollowUpTemplate`). A shop stores the text of its market language as a
 * literal; the setting group reads such a stage as "system wording" (ADR-177), so shops of
 * different markets that use the default compare equal. `unpaid-system-wording.test.ts` keeps
 * this list equal to the backend source.
 */
export const UNPAID_ORDER_SYSTEM_WORDING: ReadonlySet<string> = new Set([
  "Hi, I noticed your order {{order_id}} with {{product_count}} item(s) is still unpaid. If checkout or payment failed, or if you still have questions about the product, I am happy to help.",
  "Hola, veo que su pedido {{order_id}} con {{product_count}} artículo(s) aún está sin pagar. Si tuvo algún problema con el checkout o el pago, o si aún tiene dudas sobre el producto, con gusto le ayudo.",
  "Bonjour, j’ai remarqué que votre commande {{order_id}} avec {{product_count}} article(s) n’est pas encore payée. Si vous avez eu un souci au paiement, ou si vous avez encore des questions sur le produit, je peux vous aider.",
  "Hallo, ich sehe, dass Ihre Bestellung {{order_id}} mit {{product_count}} Artikel(n) noch unbezahlt ist. Wenn es beim Checkout oder Bezahlen ein Problem gab oder Sie noch Fragen zum Produkt haben, helfe ich gern.",
  "Ciao, ho notato che il tuo ordine {{order_id}} con {{product_count}} articolo/i risulta ancora non pagato. Se hai avuto problemi con checkout o pagamento, o hai ancora domande sul prodotto, sono qui per aiutarti.",
  "Olá, notei que o seu pedido {{order_id}} com {{product_count}} item(ns) ainda não foi pago. Se teve algum problema no checkout ou pagamento, ou se ainda tem dúvidas sobre o produto, posso ajudar.",
  "Hallo, ik zie dat uw bestelling {{order_id}} met {{product_count}} artikel(en) nog niet is betaald. Als er iets misging bij het afrekenen of betalen, of als u nog vragen heeft over het product, help ik graag.",
  "Dzień dobry, widzę, że zamówienie {{order_id}} z {{product_count}} produktem/produktami nadal nie jest opłacone. Jeśli wystąpił problem przy finalizacji lub płatności albo nadal ma Pan/Pani pytania o produkt, chętnie pomogę.",
  "Merhaba, {{product_count}} ürün içeren {{order_id}} numaralı siparişinizin hâlâ ödenmediğini görüyorum. Ödeme/checkout sırasında sorun yaşadıysanız veya ürün hakkında hâlâ sorularınız varsa yardımcı olabilirim.",
  "Halo, saya melihat pesanan {{order_id}} dengan {{product_count}} item masih belum dibayar. Jika ada kendala saat checkout atau pembayaran, atau masih ada pertanyaan tentang produk, saya siap membantu.",
  "Hai, saya nampak pesanan {{order_id}} dengan {{product_count}} item masih belum dibayar. Jika ada masalah semasa checkout atau pembayaran, atau masih ada soalan tentang produk, saya sedia membantu.",
  "สวัสดีครับ/ค่ะ เห็นว่าคำสั่งซื้อ {{order_id}} ที่มีสินค้า {{product_count}} รายการยังไม่ได้ชำระเงิน หากมีปัญหาในการเช็กเอาต์/ชำระเงิน หรือยังมีคำถามเกี่ยวกับสินค้า เรายินดีช่วยเหลือครับ/ค่ะ",
  "Xin chào, tôi thấy đơn hàng {{order_id}} với {{product_count}} sản phẩm vẫn chưa được thanh toán. Nếu bạn gặp vấn đề khi thanh toán/checkout, hoặc còn câu hỏi về sản phẩm, tôi rất sẵn lòng hỗ trợ.",
  "Hi, napansin kong hindi pa bayad ang order {{order_id}} na may {{product_count}} item. Kung may naging problema sa checkout o payment, o may tanong pa kayo tungkol sa produkto, handa akong tumulong.",
  "您好，我看到您的订单 {{order_id}}（{{product_count}} 件商品）还没有完成付款。如果您在下单或付款时遇到问题，或者对商品还有疑问，我都可以帮您看看。",
  "您好，我看到您的訂單 {{order_id}}（{{product_count}} 件商品）還沒有完成付款。如果您在下單或付款時遇到問題，或者對商品還有疑問，我都可以幫您看看。",
  "こんにちは。{{product_count}} 点の商品を含むご注文 {{order_id}} がまだ未払いのようです。チェックアウトやお支払いでお困りの場合、または商品についてまだご質問がある場合はお手伝いします。",
  "안녕하세요. {{product_count}}개 상품이 포함된 주문 {{order_id}}의 결제가 아직 완료되지 않은 것 같습니다. 체크아웃/결제에 문제가 있었거나 상품에 대해 궁금한 점이 남아 있다면 도와드리겠습니다.",
  "مرحبًا، لاحظت أن طلبك {{order_id}} الذي يحتوي على {{product_count}} عنصر/عناصر لم يتم دفعه بعد. إذا واجهت مشكلة في إتمام الطلب أو الدفع، أو كانت لديك أسئلة عن المنتج، يسعدني مساعدتك.",
  "नमस्ते, मैंने देखा कि आपका ऑर्डर {{order_id}} जिसमें {{product_count}} आइटम हैं अभी भुगतान नहीं हुआ है। यदि checkout या भुगतान में समस्या आई है, या उत्पाद के बारे में कोई सवाल है, तो मैं मदद कर सकता/सकती हूँ।",
  "Üdvözlöm, látom, hogy a(z) {{order_id}} rendelése {{product_count}} tétellel még nincs kifizetve. Ha gond volt a checkoutnál vagy fizetésnél, vagy még kérdése van a termékkel kapcsolatban, szívesen segítek.",
  "হ্যালো, দেখছি আপনার অর্ডার {{order_id}}-এ {{product_count}}টি আইটেম আছে এবং এখনও পেমেন্ট হয়নি। checkout বা পেমেন্টে সমস্যা হলে, অথবা পণ্য সম্পর্কে কোনো প্রশ্ন থাকলে, আমি সাহায্য করতে পারি।",
  "السلام علیکم، میں نے دیکھا کہ آپ کا آرڈر {{order_id}} جس میں {{product_count}} آئٹم ہیں ابھی ادا نہیں ہوا۔ اگر checkout یا ادائیگی میں مسئلہ ہوا ہے، یا پروڈکٹ کے بارے میں سوال ہے، تو میں مدد کر سکتا/سکتی ہوں۔",
  "Здравствуйте, я вижу, что заказ {{order_id}} с {{product_count}} товар(ами) еще не оплачен. Если возникла проблема с оформлением или оплатой, либо у вас остались вопросы о товаре, я с радостью помогу.",
  "Вітаю, бачу, що замовлення {{order_id}} з {{product_count}} товар(ами) ще не оплачено. Якщо виникла проблема з оформленням чи оплатою або залишилися питання про товар, я із задоволенням допоможу.",
  "שלום, שמתי לב שההזמנה {{order_id}} עם {{product_count}} פריט(ים) עדיין לא שולמה. אם הייתה בעיה בתשלום/בקופה, או שיש לך עדיין שאלות על המוצר, אשמח לעזור.",
  "Dobrý den, všiml/a jsem si, že objednávka {{order_id}} s {{product_count}} položkou/položkami stále není zaplacená. Pokud nastal problém při dokončení objednávky nebo platbě, případně máte otázky k produktu, rád/a pomohu.",
  "Dobrý deň, všimol/všimla som si, že objednávka {{order_id}} s {{product_count}} položkou/položkami stále nie je zaplatená. Ak nastal problém pri dokončení objednávky alebo platbe, prípadne máte otázky k produktu, rád/rada pomôžem.",
  "Bună ziua, am observat că ordinul {{order_id}} cu {{product_count}} articol(e) este încă neplătit. Dacă a apărut o problemă la checkout sau plată, ori aveți întrebări despre produs, vă pot ajuta.",
  "Γεια σας, παρατήρησα ότι η παραγγελία {{order_id}} με {{product_count}} προϊόν(τα) παραμένει απλήρωτη. Αν αντιμετωπίσατε πρόβλημα στο checkout ή στην πληρωμή, ή έχετε ακόμη ερωτήσεις για το προϊόν, μπορώ να βοηθήσω.",
  "Hej, jag ser att din order {{order_id}} med {{product_count}} artikel/artiklar fortfarande är obetald. Om något gick fel i kassan eller vid betalningen, eller om du fortfarande har frågor om produkten, hjälper jag gärna till.",
  "Hei, jeg ser at bestillingen {{order_id}} med {{product_count}} vare(r) fortsatt ikke er betalt. Hvis du hadde problemer med checkout eller betaling, eller fortsatt har spørsmål om produktet, hjelper jeg gjerne.",
  "Hej, jeg kan se, at din ordre {{order_id}} med {{product_count}} vare(r) stadig ikke er betalt. Hvis der opstod et problem ved checkout eller betaling, eller hvis du stadig har spørgsmål om produktet, hjælper jeg gerne.",
  "Hei, huomasin että tilauksesi {{order_id}}, jossa on {{product_count}} tuotetta, on vielä maksamatta. Jos kassalla tai maksussa ilmeni ongelma tai sinulla on vielä kysyttävää tuotteesta, autan mielelläni.",
  "Just checking in about order {{order_id}}. If you are still having trouble with checkout or payment, I am happy to help.",
  "Solo quería dar seguimiento al pedido {{order_id}}. Si aún tiene problemas con el checkout o el pago, con gusto le ayudo.",
  "Je reviens vers vous au sujet de la commande {{order_id}}. Si vous rencontrez toujours un problème au paiement, je peux vous aider.",
  "Ich wollte kurz wegen der Bestellung {{order_id}} nachfragen. Falls es beim Checkout oder Bezahlen noch ein Problem gibt, helfe ich gern.",
  "Volevo ricontattarti per l’ordine {{order_id}}. Se hai ancora problemi con il checkout o il pagamento, sono qui per aiutarti.",
  "想再跟进一下您的订单 {{order_id}}。如果您在下单或付款时仍有问题，我可以继续帮您处理。",
  "想再跟進一下您的訂單 {{order_id}}。如果您在下單或付款時仍有問題，我可以繼續協助您。",
]);
