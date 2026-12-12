import Button from 'react-bootstrap/Button';
import Card from 'react-bootstrap/Card';
import Col from 'react-bootstrap/Col';
import Row from 'react-bootstrap/Row';
import { Link } from 'react-router-dom';

const PARTNERSHIP_PROGRAMS = [
  {
    title: 'Kemitraan Sekolah & Perguruan Tinggi',
    description:
      'Program outing class, studi lapangan ekologi, kurikulum merdeka belajar, hingga pendampingan KKN dan pengabdian masyarakat.',
  },
  {
    title: 'Kemitraan UMKM & Pemasaran Produk Lokal',
    description:
      'Kolaborasi produksi, pengemasan, serta distribusi produk olahan herbal, kuliner desa, dan kerajinan tangan warga.',
  },
  {
    title: 'Kemitraan Komunitas & Perusahaan (CSR)',
    description:
      'Pelaksanaan kegiatan penghijauan, konservasi mata air, workshop ecoprint, serta gathering komunitas bernuansa alam.',
  },
];

function KemitraanPage() {
  return (
    <div className="py-3">
      <div className="mb-4 text-center">
        <h2 className="fw-bold mb-2">Program Kemitraan</h2>
        <p className="text-muted mb-0">
          Terbuka untuk kolaborasi bersama institusi pendidikan, komunitas, pelaku UMKM, dan mitra
          CSR.
        </p>
      </div>

      <Row className="g-4 mb-4">
        {PARTNERSHIP_PROGRAMS.map((item) => (
          <Col md={4} key={item.title}>
            <Card className="h-100 shadow-sm border-0">
              <Card.Body className="p-4">
                <h5 className="fw-bold text-success mb-2">{item.title}</h5>
                <p className="small text-muted mb-0" style={{ lineHeight: 1.7 }}>
                  {item.description}
                </p>
              </Card.Body>
            </Card>
          </Col>
        ))}
      </Row>

      <Card className="shadow-sm border-0 bg-light">
        <Card.Body className="p-4 d-flex flex-wrap justify-content-between align-items-center gap-3">
          <div>
            <h5 className="fw-bold mb-1">Tertarik Menjalin Kerja Sama?</h5>
            <p className="small text-muted mb-0">
              Kirimkan proposal atau hubungi tim pengelola Eduwisata Belik Ayu untuk penjadwalan
              kunjungan dan diskusi kemitraan.
            </p>
          </div>
          <div className="d-flex gap-2">
            <Button as={Link} to="/alamat" variant="success">
              Lihat Kontak &amp; Alamat
            </Button>
            <Button as={Link} to="/produk" variant="outline-success">
              Lihat Daftar Paket
            </Button>
          </div>
        </Card.Body>
      </Card>
    </div>
  );
}

export default KemitraanPage;
