package controllers

import (
	"archive/zip"
	"bytes"
	"encoding/xml"
	"fmt"
	"strings"

	htmlparser "golang.org/x/net/html"
)

func xmlEscape(value string) string {
	var b bytes.Buffer
	_ = xml.EscapeText(&b, []byte(value))
	return b.String()
}

func docxRun(text string, bold, italic, underline bool) string {
	if strings.TrimSpace(text) == "" {
		return ""
	}

	var properties strings.Builder

	if bold {
		properties.WriteString("<w:b/>")
	}

	if italic {
		properties.WriteString("<w:i/>")
	}

	if underline {
		properties.WriteString(`<w:u w:val="single"/>`)
	}

	rPr := ""
	if properties.Len() > 0 {
		rPr = "<w:rPr>" + properties.String() + "</w:rPr>"
	}

	return fmt.Sprintf(
		`<w:r>%s<w:t xml:space="preserve">%s</w:t></w:r>`,
		rPr,
		xmlEscape(text),
	)
}

func collectDOCXRuns(
	node *htmlparser.Node,
	bold bool,
	italic bool,
	underline bool,
) string {
	var result strings.Builder

	for child := node.FirstChild; child != nil; child = child.NextSibling {
		b := bold
		i := italic
		u := underline

		if child.Type == htmlparser.ElementNode {
			switch strings.ToLower(child.Data) {
			case "strong", "b":
				b = true
			case "em", "i":
				i = true
			case "u":
				u = true
			}
		}

		if child.Type == htmlparser.TextNode {
			result.WriteString(docxRun(child.Data, b, i, u))
		} else {
			result.WriteString(collectDOCXRuns(child, b, i, u))
		}
	}

	return result.String()
}

func paragraphXML(node *htmlparser.Node) string {
	tag := strings.ToLower(node.Data)

	style := ""

	switch tag {
	case "h1":
		style = `<w:pStyle w:val="Heading1"/>`
	case "h2":
		style = `<w:pStyle w:val="Heading2"/>`
	case "h3":
		style = `<w:pStyle w:val="Heading3"/>`
	}

	var alignment string

	for _, attr := range node.Attr {
		if attr.Key == "style" {
			value := strings.ToLower(attr.Val)

			switch {
			case strings.Contains(value, "text-align:center"):
				alignment = `<w:jc w:val="center"/>`
			case strings.Contains(value, "text-align:right"):
				alignment = `<w:jc w:val="right"/>`
			case strings.Contains(value, "text-align:justify"):
				alignment = `<w:jc w:val="both"/>`
			}
		}
	}

	runs := collectDOCXRuns(node, false, false, false)

	if runs == "" {
		runs = "<w:r><w:t></w:t></w:r>"
	}

	return "<w:p><w:pPr>" + style + alignment +
		"</w:pPr>" + runs + "</w:p>"
}

func convertHTMLNode(node *htmlparser.Node, output *strings.Builder) {
	if node.Type == htmlparser.ElementNode {
		tag := strings.ToLower(node.Data)

		switch tag {
		case "p", "h1", "h2", "h3", "div", "blockquote":
			output.WriteString(paragraphXML(node))
			return

		case "br":
			output.WriteString(
				`<w:p><w:r><w:br/></w:r></w:p>`,
			)
			return

		case "ul", "ol":
			for child := node.FirstChild; child != nil; child = child.NextSibling {
				if child.Type == htmlparser.ElementNode &&
					strings.EqualFold(child.Data, "li") {

					output.WriteString(
						paragraphXML(child),
					)
				}
			}
			return

		case "table":
			// Untuk tahap awal, isi tabel diekspor sebagai paragraf.
			// Struktur tabel Word akan kita tambahkan pada tahap lanjutan.
			for child := node.FirstChild; child != nil; child = child.NextSibling {
				convertHTMLNode(child, output)
			}
			return

		case "tr", "td", "th":
			output.WriteString(paragraphXML(node))
			return

		case "img":
			// Gambar memerlukan proses penyisipan media dan relasi DOCX.
			return
		}
	}

	for child := node.FirstChild; child != nil; child = child.NextSibling {
		convertHTMLNode(child, output)
	}
}

func buildManualBookDOCX(
	title string,
	customerName string,
	projectName string,
	contentHTML string,
) ([]byte, error) {
	var body strings.Builder

	// Cover sederhana. Desain final akan disesuaikan
	// dengan referensi cover Manual Book Tamano.
	body.WriteString(`
		<w:p>
			<w:pPr>
				<w:jc w:val="center"/>
				<w:spacing w:before="2400" w:after="500"/>
			</w:pPr>
			<w:r>
				<w:rPr><w:b/><w:sz w:val="36"/></w:rPr>
				<w:t>MANUAL BOOK</w:t>
			</w:r>
		</w:p>
	`)

	body.WriteString(`
		<w:p>
			<w:pPr><w:jc w:val="center"/></w:pPr>
			<w:r>
				<w:rPr><w:b/><w:sz w:val="28"/></w:rPr>
				<w:t>` + xmlEscape(title) + `</w:t>
			</w:r>
		</w:p>
	`)

	body.WriteString(`
		<w:p>
			<w:pPr><w:jc w:val="center"/></w:pPr>
			<w:r><w:t>` + xmlEscape(customerName) + `</w:t></w:r>
		</w:p>
	`)

	body.WriteString(`
		<w:p>
			<w:pPr><w:jc w:val="center"/></w:pPr>
			<w:r><w:t>` + xmlEscape(projectName) + `</w:t></w:r>
		</w:p>
	`)

	// Pindah ke halaman isi.
	body.WriteString(
		`<w:p><w:r><w:br w:type="page"/></w:r></w:p>`,
	)

	parsed, err := htmlparser.Parse(strings.NewReader(contentHTML))
	if err != nil {
		return nil, err
	}

	for child := parsed.FirstChild; child != nil; child = child.NextSibling {
		convertHTMLNode(child, &body)
	}

	if strings.TrimSpace(contentHTML) == "" {
		body.WriteString(
			`<w:p><w:r><w:t>Belum ada isi dokumen.</w:t></w:r></w:p>`,
		)
	}

	documentXML := `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<w:document
 xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main">
 <w:body>` +
		body.String() +
		`<w:sectPr>
			<w:pgSz w:w="11906" w:h="16838"/>
			<w:pgMar w:top="1440" w:right="1440" w:bottom="1440" w:left="1440"/>
		</w:sectPr>
 </w:body>
</w:document>`

	var buffer bytes.Buffer

	archive := zip.NewWriter(&buffer)

	files := map[string]string{
		"[Content_Types].xml": `<?xml version="1.0" encoding="UTF-8"?>
<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">
	<Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/>
	<Default Extension="xml" ContentType="application/xml"/>
	<Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/>
</Types>`,

		"_rels/.rels": `<?xml version="1.0" encoding="UTF-8"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">
	<Relationship Id="rId1"
		Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument"
		Target="word/document.xml"/>
</Relationships>`,

		"word/document.xml": documentXML,
	}

	for name, content := range files {
		writer, err := archive.Create(name)
		if err != nil {
			_ = archive.Close()
			return nil, err
		}

		if _, err := writer.Write([]byte(content)); err != nil {
			_ = archive.Close()
			return nil, err
		}
	}

	if err := archive.Close(); err != nil {
		return nil, err
	}

	return buffer.Bytes(), nil
}