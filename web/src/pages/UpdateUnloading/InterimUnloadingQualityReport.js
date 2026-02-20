import Breadcrumb from "components/Common/Breadcrumb"
import { t } from "i18next"
import React, { useState } from "react"
import {
  Card,
  CardBody,
  Row,
  Col,
  Input,
  Button,
  Modal,
  ModalHeader,
  ModalBody,
  Container,
} from "reactstrap"

const InterimUnloadingQualityReport = () => {
  const [query, setQuery] = useState("")
  const [filtered, setFiltered] = useState([])
  const [showPreForm, setShowPreForm] = useState(false)
  const [showOptions, setShowOptions] = useState(false)
  const [openUploadModal, setOpenUploadModal] = useState(false)
  const [files, setFiles] = useState([])
  const [preview, setPreview] = useState({})
  const [qualityFiles, setQualityFiles] = useState([])
  const [weightFiles, setWeightFiles] = useState([])

  const dummyTrucks = [
    { truckNo: "GJ01AB1234" },
    { truckNo: "MH04XY9988" },
    { truckNo: "RJ19CC7788" },
    { truckNo: "GJ05MN5544" },
  ]

  const handleFileUpload = e => {
    const selected = Array.from(e.target.files)

    const mapped = selected.map(file => ({
      file,
      url: file.type.includes("pdf")
        ? "pdf" // pdf ka icon ke liye
        : URL.createObjectURL(file),
    }))

    setFiles(prev => [...prev, ...mapped])
  }

  const removeFile = index => {
    setFiles(prev => prev.filter((_, i) => i !== index))
  }

  const removeSelectedFile = (index, setter) => {
  setter(prev => prev.filter((_, i) => i !== index));
};

  // LIVE SEARCH
  const handleSearch = value => {
    setQuery(value)
    if (value.trim() === "") {
      setFiltered([])
    } else {
      const result = dummyTrucks.filter(t =>
        t.truckNo.toLowerCase().includes(value.toLowerCase())
      )
      setFiltered(result)
    }
  }

  const handleFileSelect = (e, setter) => {
    const selected = Array.from(e.target.files)

    const mapped = selected.map(file => ({
      file,
      url: file.type.includes("pdf") ? "pdf" : URL.createObjectURL(file),
    }))

    setter(prev => [...prev, ...mapped])
  }

  const handleSubmitSearch = () => {
    setFiltered(
      dummyTrucks.filter(t =>
        t.truckNo.toLowerCase().includes(query.toLowerCase())
      )
    )
    setShowPreForm(true)
  }

  const handlePreSubmit = () => {
    setShowOptions(true)
  }

  return (
    <div className="page-content">
      <Container fluid>
        <Breadcrumb
          title={t("Interim Unloading Quality Report")}
          breadcrumbItem={t("Interim Unloading Quality Report Page")}
        />
        <CardBody>
          <h4>Search the Truck</h4>
          <Row className="align-items-center">
            <Col lg={6}>
              <Input
                type="text"
                placeholder="Enter Truck No..."
                value={query}
                onChange={e => handleSearch(e.target.value)}
              />
            </Col>
            <Col lg={3}>
              <Button color="primary" onClick={handleSubmitSearch}>
                Submit
              </Button>
            </Col>
          </Row>

          {/* LIVE RESULTS */}
          {filtered.length > 0 && (
            <div className="mt-3">
              <h6>Matching Trucks:</h6>
              {filtered.map((t, i) => (
                <div className="p-2 bg-light rounded mb-1" key={i}>
                  {t.truckNo}
                </div>
              ))}
            </div>
          )}
          {/* PRE-CLAIM FORM */}
          {showPreForm && (
            <Card className="mt-4">
              <CardBody>
            
                <Row className="mt-0">
                  {/* Quality Report */}
                  <Col lg={6} className="mb-2">
                    <label>Upload Interim Quality Report</label>

                    {/* Hidden Inputs */}
                    <input
                      type="file"
                      id="qualityUpload"
                      accept="image/*,.pdf"
                      hidden
                      multiple
                      onChange={e => handleFileSelect(e, setQualityFiles)}
                    />

                    <div>
                      {/* Take Photo */}
                      <Button
                        color="warning"
                        className="me-2"
                        onClick={() =>
                          document.getElementById("qualityUpload").click()
                        }
                      >
                        Take Photo
                      </Button>

                      {/* Browse & Upload */}
                      <Button
                        color="info"
                        onClick={() =>
                          document.getElementById("qualityUpload").click()
                        }
                      >
                        Browse and Upload
                      </Button>
                    </div>

                    {/* Preview Section */}
                    <div className="preview-box mt-2">
                      {qualityFiles.map((item, index) => (
                        <div key={index} className="preview-wrapper">
                          {!item.file.type.includes("pdf") ? (
                            <img src={item.url} className="doc-preview-img" />
                          ) : (
                            <div className="pdf-icon">PDF</div>
                          )}

                          <div
                            className="remove-btn"
                            onClick={() =>
                              removeSelectedFile(index, setQualityFiles)
                            }
                          >
                            ×
                          </div>
                        </div>
                      ))}
                    </div>
                  </Col>

                </Row>

                <Button
                  color="primary"
                  className="mt-3"
                  onClick={handlePreSubmit}
                >
                  Submit
                </Button>
              </CardBody>
            </Card>
          )}

          {/* OPTIONS AFTER SUBMIT */}
          {showOptions && (
            <Card className="mt-4">
              <CardBody>
                <h5>Select an Option</h5>

                <div className="d-flex gap-3 mt-3 flex-wrap">
                  <Button
                    color="secondary"
                    onClick={() => setOpenUploadModal(true)}
                  >
                    Stop Further Unloading and return the truck 
                  </Button>

                  <Button
                    color="warning"
                    onClick={() => setOpenUploadModal(true)}
                  >
                    Please send video of sampling
                  </Button>

                  <Button color="success">
                    We accept the interim report 
                  </Button>
                </div>
              </CardBody>
            </Card>
          )}

          {/* UPLOAD VIDEO MODAL */}
          <Modal
            isOpen={openUploadModal}
            toggle={() => setOpenUploadModal(false)}
          >
            <ModalHeader toggle={() => setOpenUploadModal(false)}>
              Upload Sampling Video
            </ModalHeader>
            <ModalBody>
              <Row>
                <Col lg={12}>
                  {/* Hidden File Input */}
                  <input
                    type="file"
                    id="uploadBtn"
                    accept="image/*,.pdf"
                    multiple
                    hidden
                    onChange={handleFileUpload}
                  />

                  {/* CARD STYLE ROW */}
                  <div
                    className="p-3 mb-3"
                    style={{
                      border: "1px solid #eee",
                      borderRadius: "10px",
                      background: "#fafafa",
                    }}
                  >
                    <Row className="align-items-center">
                      <Col lg={6}>
                        <Button color="warning" className="w-100">
                          Make Video
                        </Button>
                      </Col>

                      <Col lg={6}>
                        <Button
                          color="info"
                          className="w-100"
                          onClick={() =>
                            document.getElementById("uploadBtn").click()
                          }
                        >
                          Browse & Upload
                        </Button>
                      </Col>
                    </Row>
                  </div>

                  {/* Preview Section */}
                  <div className="preview-box">
                    {files.map((item, index) => (
                      <div key={index} className="preview-wrapper">
                        {/* Image Preview */}
                        {!item.file.type.includes("pdf") ? (
                          <img
                            src={item.url}
                            alt="preview"
                            className="doc-preview-img"
                          />
                        ) : (
                          <div className="pdf-icon">PDF</div>
                        )}

                        {/* Remove Button */}
                        <div
                          className="remove-btn"
                          onClick={() => removeFile(index)}
                        >
                          ×
                        </div>
                      </div>
                    ))}
                  </div>

                  <div className="d-flex justify-content-center mt-3">
                    <Button
                      color="primary"
                      style={{
                        padding: "6px 20px",
                        fontSize: "14px",
                        borderRadius: "6px",
                      }}
                    >
                      Submit
                    </Button>
                  </div>
                </Col>
              </Row>
            </ModalBody>
          </Modal>
        </CardBody>
      </Container>
    </div>
  )
}

export default InterimUnloadingQualityReport;

