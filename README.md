# TaskFlowAPI

Sürüm hazırlığı yapan bir yazılım ekibi için görev yönetimi REST API'si.

## Kurulum

Node.js 22 veya üzeri ve npm gerekir. Teslim için oluşturulan GitHub reposunda **Code → Download ZIP** ile projeyi indirin ve arşivi çıkarın. Terminali `package.json` dosyasının bulunduğu klasörde açın.

```bash
npm install
npm start
```

Sunucu `http://127.0.0.1:3000` adresinde çalışır. Görevler ilk yazma işleminden itibaren `data/tasks.json` dosyasına kaydedilir. Bu proje tek bir yerel sunucu süreciyle kullanılmak üzere tasarlanmıştır. İsteklerin zaman damgası (UTC), HTTP metodu ve yolu terminalde görünür.

## API uçları

| İşlem | Metot ve yol | Başarı kodu |
|---|---|---|
| Görev ekle | `POST /tasks` | 201 |
| Görevleri listele | `GET /tasks` | 200 |
| Görev detayını getir | `GET /tasks/:id` | 200 |
| Görevi güncelle | `PATCH /tasks/:id` | 200 |
| Görevi sil | `DELETE /tasks/:id` | 204 |

Oluştururken `title`, `project` ve `assignee` alanlarına boş olmayan metin yazın. `description` isteğe bağlıdır ve verilmezse boş metin olarak kaydedilir. `priority` için `low`, `medium` (varsayılan) veya `high` kullanın. `status` için `pending` (varsayılan), `in_progress` veya `completed` kullanın. `PATCH` isteğinde yalnızca değişecek alanları gönderin. API `id`, `createdAt` ve `updatedAt` alanlarını üretir. Geçersiz istek 400, bulunamayan görev 404 döner.

## Postman ile doğrulama

1. Sunucuyu başlatın ve `postman/TaskFlow.postman_collection.json` dosyasını Postman'a aktarın.
2. Koleksiyondaki beş isteği sırayla çalıştırın. Görev ekleme isteği, yeni görevin kimliğini `taskId` değişkenine otomatik kaydeder. Detay, güncelleme ve silme istekleri bu kimliği kullanır.
3. Beş işlemin test ekran görüntüleri `postman/screenshots/` klasöründe yer alır. Silme isteği `204 No Content` döndürür ve yanıt gövdesi boştur.
## Postman test ekran görüntüleri

### 1. Görev ekleme — `201 Created`

![Postman görev ekleme testi](postman/screenshots/1-ekle.png)

### 2. Görevleri listeleme — `200 OK`

![Postman görev listeleme testi](postman/screenshots/2-listele.png)

### 3. Görev detayı — `200 OK`

![Postman görev detayı testi](postman/screenshots/3-detay.png)

### 4. Görev güncelleme — `200 OK`

![Postman görev güncelleme testi](postman/screenshots/4-guncelle.png)

### 5. Görev silme — `204 No Content`

![Postman görev silme testi](postman/screenshots/5-sil.png)

## Ek test sonuçları 

Ek testlerin ekran görüntüleri [Postman ekran görüntüleri klasöründe](postman/screenshots/) yer alır.

| Test | HTTP yanıtı | Gözlenen sonuç |
|---|---|---|
| Durum ve öncelik filtresi | `200 OK` | `pending` durumundaki yüksek öncelikli görev listelendi. |
| Görev arama | `200 OK` | `ödeme` araması ilgili görevi döndürdü. |
| Sorumluya göre listeleme | `200 OK` | QA Ekibi’ne atanmış görev döndü. |
| Sayfalama ve sıralama | `200 OK` | İlk sayfada yalnızca en yeni görev döndü. |
| Genel rapor | `200 OK` | 2 toplam, 2 bekleyen, 0 devam eden ve 0 tamamlanan görev gösterildi. |
| Bekleyen görev raporu | `200 OK` | Bekleyen görev sayısı 2 döndü. |
| Tamamlanan görev raporu | `200 OK` | Tamamlanan görev sayısı 0 döndü. |
| Geçersiz öncelik doğrulaması | `400 Bad Request` | `urgent` önceliği reddedildi ve hata mesajı döndü. |
