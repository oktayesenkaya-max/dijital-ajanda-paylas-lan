# Dijital ajanda

Telefonda ve bilgisayarda kullanılan Türkçe ortak ajanda: takvim, toplantı notları ve ekleri, görevler, ödeme, tahsilat, teklif, sipariş ve ihale takibi, günlük şantiye raporu, iş programı ve doğum günleri.

- `index.html`: ajandanın tamamı. Claude artifact'i olarak çalışır; kayıtları `db`, dosya ve sesleri `assets`, `microphone`, `dictation` ve `downloads` yetenekleriyle yönetir. Dosya tek başına açılırsa sayfa görünür ama kayıt tutmaz.
- `scripts/sabah-ozeti.js`: ajanda kayıtlarından sabah e-postasının metnini üretir. Kendisi e-posta göndermez.

Ajandaya girilen kayıtlar bu depoda bulunmaz.
