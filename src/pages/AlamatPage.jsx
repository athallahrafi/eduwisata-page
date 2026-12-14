import Card from 'react-bootstrap/Card';
import Col from 'react-bootstrap/Col';
import ListGroup from 'react-bootstrap/ListGroup';
import Row from 'react-bootstrap/Row';
import LokasiMapsSection from '../components/LokasiMapsSection.jsx';

function AlamatPage() {
  return (
    <div className="pb-3">
      <LokasiMapsSection />

      <div className="mb-4 text-center">
        <h2 className="fw-bold mb-2">Alamat &amp; Lokasi Kunjungan</h2>
        <p className="text-muted mb-0">
          Informasi alamat lengkap, jam operasional, dan panduan akses menuju Eduwisata Belik Ayu.
        </p>
      </div>

      <Row className="g-4">
        <Col lg={6}>
          <Card className="h-100 shadow-sm border-0">
            <Card.Body className="p-4">
              <h5 className="fw-bold text-success mb-3">Alamat Lengkap</h5>
              <ListGroup variant="flush">
                <ListGroup.Item className="px-0">
                  <div className="fw-semibold">Lokasi</div>
                  <div className="text-muted small">
                    Kawasan Sumber Mata Air Belik Ayu, Dusun Belik Ayu, Desa Wisata Edukasi
                  </div>
                </ListGroup.Item>
                <ListGroup.Item className="px-0">
                  <div className="fw-semibold">Jam Operasional</div>
                  <div className="text-muted small">
                    Setiap Hari (Senin - Minggu), pukul 08.00 - 17.00 WIB
                  </div>
                </ListGroup.Item>
                <ListGroup.Item className="px-0">
                  <div className="fw-semibold">Kontak Informasi &amp; Reservasi</div>
                  <div className="text-muted small">
                    Email: halo@eduwisata-belikayu.id &middot; Telepon / WhatsApp: +62 812-0000-0000
                  </div>
                </ListGroup.Item>
                <ListGroup.Item className="px-0">
                  <div className="fw-semibold">Fasilitas Area</div>
                  <div className="text-muted small">
                    Pendopo pertemuan, area parkir bus &amp; kendaraan pribadi, mushola, toilet
                    bersih, area sawah edukasi, dan galeri UMKM.
                  </div>
                </ListGroup.Item>
              </ListGroup>
            </Card.Body>
          </Card>
        </Col>

        <Col lg={6}>
          <Card className="h-100 shadow-sm border-0 bg-light">
            <Card.Body className="p-4 d-flex flex-column justify-content-between">
              <div>
                <h5 className="fw-bold text-success mb-3">Panduan Akses</h5>
                <p className="text-muted small" style={{ lineHeight: 1.7 }}>
                  Kawasan Eduwisata Belik Ayu dapat ditempuh menggunakan kendaraan roda dua, mobil
                  pribadi, maupun bus rombongan sekolah. Jalan masuk sudah beraspal dengan papan
                  penunjuk arah menuju area pendopo utama.
                </p>
                <p className="text-muted small" style={{ lineHeight: 1.7 }}>
                  Untuk kunjungan rombongan di atas 20 peserta, disarankan melakukan konfirmasi
                  jadwal minimal 3 hari sebelum kedatangan agar tim pemandu lokal dapat menyiapkan
                  area dan perlengkapan praktik.
                </p>
              </div>
              <div className="p-3 bg-white rounded border text-center">
                <div className="fw-semibold small text-success mb-1">Titik Kumpul Pengunjung</div>
                <div className="small text-muted">
                  Pendopo Utama Eduwisata Belik Ayu (Gerbang Timur Area Persawahan)
                </div>
              </div>
            </Card.Body>
          </Card>
        </Col>
      </Row>
    </div>
  );
}

export default AlamatPage;
