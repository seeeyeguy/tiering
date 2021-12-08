import Dropzone from "dropzone";
import React, { Component } from "react";
import styled from "styled-components";

const DashedBox = styled.div`
  margin-top: auto;
  margin-bottom: auto;
  margin-right: 15%;
  margin-left: 15%;
  height: auto;
  padding: 3rem;
  flex-grow: 1;
  align-self: stretch;

  cursor: pointer;

  border: 5px dashed var(--color-vibrant-red);
  min-height: 150px;
  min-width: 400px;
  text-align: center;
  background-color: var(--color-light-gray);

  & > label {
    color: var(--color-stealth-light);
  }

  &:hover {
    background-color: var(--color-light-grey-lightest);
  }
`;

const UploadTextSuccess = styled.h1`
  font-weight: bold;
  font-size: 1.15em;
  pointer-events: none !important;
  color: var(--color-success);
`;

const UploadTextFailure = styled.h1`
  font-weight: bold;
  font-size: 1.15em;
  pointer-events: none !important;
  color: var(--color-vibrant-red);
`;

const UploadTextErrorDescription = styled.div`
  font-size: 0.75em;
  padding-bottom: 10px;
  font-weight: normal;
  width: 100% !important;
  line-break: auto;
  word-break: break-word;
  white-space: initial;
  text-align: center;
  pointer-events: none !important;
  color: var(--color-vibrant-red);
`;

const UploadText = styled.label`
  height: calc(100% - 1.5em);
  font-weight: bold;
  font-size: 2em;
  /* Allow click through text to underlying dropzone */
  pointer-events: none !important;

  background-color: transparent;
  border: 0px solid transparent;
`;

// Implementation modified from CAC
class FileUploader extends Component {
  // ESLint wants the below line to be outside the class definition. However, this results in
  // "Syntax error: Unexpected reserved word 'static'"
  // eslint-disable-next-line react/static-property-placement

  constructor(props) {
    super(props);
    this.dropzone = null;
    this.dropzoneRef = React.createRef();
    this.state = {
      uploading: false,
      message: props.fileZoneMessage,
    };
  }

  async componentDidMount() {
    Dropzone.autoDiscover = false;

    if (this.dropzoneRef.current) {
      this.handleLoad();
    } else {
      this.setState({ message: <span>Please Reload Page</span> });
    }
  }

  componentWillUnmount() {
    if (this.dropzone) {
      this.dropzone.disable();
    }
  }

  handleLoad = () => {
    const newDropZoneId = "div#" + this.props.dropzoneId;
    this.dropzone = new Dropzone(newDropZoneId, {
      url: this.props.uploadUrl,
      acceptedFiles: ".xls,.xlsm,.xlsx", // Only accept excel files
      parallelUploads: 1,
    });

    this.dropzone.on("sending", () => {
      this.props.setUploading(true);
      this.setState({ uploading: true, message: this.props.fileZoneMessage });
    });

    this.dropzone.on("complete", file => {
      this.props.setUploading(false);
      this.setState({ uploading: false });
      this.dropzone.removeFile(file);
    });

    this.dropzone.on("success", (_file, message) => {
      this.props.setUploading(false);
      this.setState({
        message: (
          // eslint-disable-next-line jsx-a11y/label-has-associated-control
          <label>
            <UploadTextSuccess>Upload Successful</UploadTextSuccess>
            Please allow ~1 minute to process
            <br />
            Drag & Drop File Here
            <br />
            or Click to Overwrite
          </label>
        ),
      });
    });

    this.dropzone.on("error", (_file, errorMessage) => {
      console.error(errorMessage);
      this.props.setUploading(false);
      this.setState({
        message: (
          // eslint-disable-next-line jsx-a11y/label-has-associated-control
          <label>
            <UploadTextFailure>Upload Failed</UploadTextFailure>
            <UploadTextErrorDescription>
              {errorMessage.message}
            </UploadTextErrorDescription>
            Drag & Drop File Here
            <br />
            or Click to Upload
          </label>
        ),
      });
    });
  };
  //dropzonecrmmapping
  render() {
    const { message, uploading } = this.state;
    return (
      <>
        <DashedBox id={this.props.dropzoneId} ref={this.dropzoneRef}>
          <UploadText className={` ${uploading ? "is-loading" : ""}`}>
            {message}
          </UploadText>
        </DashedBox>
      </>
    );
  }
}

export default FileUploader;
