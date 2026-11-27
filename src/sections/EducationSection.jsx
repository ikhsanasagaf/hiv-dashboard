import SectionHeading from '../components/SectionHeading'

export default function EducationSection() {
  return (
    <section id="edukasi" aria-labelledby="edukasi-title" className="py-14 md:py-20">
      <SectionHeading
        id="edukasi-title"
        index="04"
        title="Edukasi dan layanan"
        description="Informasi umum tentang HIV dan langkah yang bisa diambil. Bagian ini tidak memuat angka kasus."
      />

      <div className="mt-8 grid gap-x-10 gap-y-8 md:grid-cols-2">
        <article className="border-t border-line pt-5">
          <h3 className="font-serif text-2xl tracking-tight">Apa itu HIV?</h3>
          <p className="mt-3 text-sm leading-relaxed text-muted">
            HIV menyerang sistem kekebalan tubuh, terutama sel CD4. Tanpa pengobatan, infeksi dapat
            berkembang menjadi AIDS. Obat antiretroviral (ARV) menekan jumlah virus sehingga orang
            dengan HIV dapat hidup sehat, tetapi ARV bukan obat yang menghilangkan virus sepenuhnya.
          </p>
        </article>

        <article className="border-t border-line pt-5">
          <h3 className="font-serif text-2xl tracking-tight">Cara penularan</h3>
          <p className="mt-3 text-sm leading-relaxed text-muted">
            HIV menular melalui hubungan seks tanpa kondom, penggunaan jarum suntik bergantian, dan
            dari ibu ke anak selama kehamilan, persalinan, atau menyusui. HIV tidak menular melalui
            jabat tangan, berpelukan, berbagi alat makan, keringat, atau gigitan nyamuk.
          </p>
        </article>

        <article className="border-t border-line pt-5">
          <h3 className="font-serif text-2xl tracking-tight">Pencegahan</h3>
          <p className="mt-3 text-sm leading-relaxed text-muted">
            Gunakan kondom dengan benar dan konsisten, hindari berbagi jarum suntik, dan lakukan tes
            HIV sesuai anjuran tenaga kesehatan. Konsultasikan juga pilihan PrEP dan PEP bila kamu
            merasa berisiko terpapar HIV.
          </p>
        </article>

        <article className="border-t border-line pt-5">
          <h3 className="font-serif text-2xl tracking-tight">Tes dan pengobatan</h3>
          <p className="mt-3 text-sm leading-relaxed text-muted">
            Tes HIV disertai konseling bersifat rahasia. Jika hasilnya positif, pengobatan ARV
            dimulai sedini mungkin dan dijalani secara rutin. Kepatuhan minum obat membantu menekan
            virus dan menjaga kualitas hidup.
          </p>
        </article>

        <article className="border-t border-line pt-5 md:col-span-2">
          <h3 className="font-serif text-2xl tracking-tight">Hindari stigma</h3>
          <p className="mt-3 max-w-3xl text-sm leading-relaxed text-muted">
            Jangan menyebarkan status HIV seseorang tanpa izin. Stigma dan diskriminasi membuat
            orang menunda tes dan pengobatan. Dukungan sosial yang terbuka membantu penanganan HIV
            berjalan lebih baik.
          </p>
        </article>
      </div>

      <div className="mt-8 border border-line p-5">
        <h3 className="text-sm font-semibold">Catatan penting</h3>
        <p className="mt-2 max-w-3xl text-sm leading-relaxed text-muted">
          Halaman ini bersifat informasi umum, bukan pengganti konsultasi tenaga kesehatan. Untuk
          tes, konseling, atau pengobatan, hubungi Puskesmas atau fasilitas kesehatan terdekat.
        </p>
      </div>
    </section>
  )
}
