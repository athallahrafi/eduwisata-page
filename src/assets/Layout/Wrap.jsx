import Container from 'react-bootstrap/Container';
import Nav from 'react-bootstrap/Nav';
import Navbar from 'react-bootstrap/Navbar';
import Row from 'react-bootstrap/Row';
import Col from 'react-bootstrap/Col';
import { Link, NavLink } from 'react-router-dom';

function Wrap({ children, name }) {
  return (
    <div className="d-flex flex-column min-vh-100">
      <Navbar
        collapseOnSelect
        expand="lg"
        fixed="top"
        bg="light"
        data-bs-theme="light"
        className="py-3 shadow-sm"
      >
        <Container>
          <Navbar.Brand as={Link} to="/" className="fw-bold fs-4 text-success">
            {name}
          </Navbar.Brand>
          <Navbar.Toggle aria-controls="main-navbar" />
          <Navbar.Collapse id="main-navbar">
            <Nav className="ms-auto gap-lg-2">
              <Nav.Link as={NavLink} to="/" end>
                Home
              </Nav.Link>
              <Nav.Link as={NavLink} to="/produk">
                Produk
              </Nav.Link>
              <Nav.Link as={NavLink} to="/artikel">
                Artikel
              </Nav.Link>
              <Nav.Link as={NavLink} to="/tentang">
                Tentang
              </Nav.Link>
              <Nav.Link as={NavLink} to="/alamat">
                Alamat
              </Nav.Link>
              <Nav.Link as={NavLink} to="/kemitraan">
                Kemitraan
              </Nav.Link>
            </Nav>
          </Navbar.Collapse>
        </Container>
      </Navbar>

      <main className="flex-grow-1" style={{ paddingTop: '96px' }}>
        <Container>
          <Row className="justify-content-center">
            <Col xs={12}>{children}</Col>
          </Row>
        </Container>
      </main>

      <footer className="bg-light text-dark mt-5 py-4 border-top">
        <Container>
          <Row className="g-4">
            <Col md={4}>
              <h5 className="text-dark fw-bold">{name}</h5>
              <p className="text-muted small mb-0">
                Wisata edukasi alam, pertanian organik, kuliner tradisional, dan pemberdayaan UMKM
                masyarakat desa.
              </p>
            </Col>
            <Col md={4}>
              <h5 className="text-dark fw-bold">Navigasi</h5>
              <ul className="list-unstyled small mb-0 d-flex flex-wrap gap-3">
                <li>
                  <Link to="/produk" className="text-decoration-none text-success">
                    Produk
                  </Link>
                </li>
                <li>
                  <Link to="/artikel" className="text-decoration-none text-success">
                    Artikel
                  </Link>
                </li>
                <li>
                  <Link to="/tentang" className="text-decoration-none text-success">
                    Tentang
                  </Link>
                </li>
                <li>
                  <Link to="/alamat" className="text-decoration-none text-success">
                    Alamat
                  </Link>
                </li>
                <li>
                  <Link to="/kemitraan" className="text-decoration-none text-success">
                    Kemitraan
                  </Link>
                </li>
              </ul>
            </Col>
            <Col md={4}>
              <h5 className="text-dark fw-bold">Kontak & Lokasi</h5>
              <p className="text-muted small mb-0">
                Kawasan Eduwisata Belik Ayu &middot; Buka setiap hari 08.00 - 17.00 WIB
              </p>
            </Col>
          </Row>
        </Container>
      </footer>
    </div>
  );
}

export default Wrap;
