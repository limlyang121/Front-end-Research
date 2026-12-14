import * as React from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { Button, Group, Paper, Stack, Text, Textarea, TextInput } from '@mantine/core';
import { Dropzone, PDF_MIME_TYPE } from '@mantine/dropzone';
import { TbFileTypePdf, TbUpload, TbX } from 'react-icons/tb';
import { addPapers, getPaperByID, updatePaper } from './Axios';
import { displayErrorMessage } from '../General/GeneralFunction';
import { PageHeader } from '../components/PageHeader';
import { LoadingState } from '../components/LoadingState';
import { getErrorMessage, notifyError, notifySuccess } from '../components/feedback';

const paperFormState = {
  paperID: '',
  fileInfo: { fileDataId: null, fileType: '' },
  status: '',
  paperInfo: {
    title: '',
    filename: '',
    upload: '',
    authorID: { id: '', firstName: '', lastName: '', height: '', weight: '' },
    description: '',
  },
};

function PaperEdit() {
  const [isLoading, setIsLoading] = React.useState(false);
  const [loading, setLoading] = React.useState(false);
  const [myFile, setFile] = React.useState(null);
  const [myPaper, setPaper] = React.useState(paperFormState);
  const { id } = useParams();
  const isNew = id === 'new';
  const navigate = useNavigate();

  React.useEffect(() => {
    const loadData = async () => {
      try {
        setPaper(await getPaperByID(id));
      } catch (error) {
        displayErrorMessage(error, navigate, -1);
      } finally {
        setLoading(false);
      }
    };
    if (!isNew) {
      setLoading(true);
      loadData();
    }
  }, [id, isNew, navigate]);

  const handleChange = (event) => {
    const { name, value } = event.target;
    const [field, subfield] = name.split('.');
    if (subfield) {
      setPaper((prev) => ({ ...prev, [field]: { ...prev[field], [subfield]: value } }));
    } else {
      setPaper((prev) => ({ ...prev, [name]: value }));
    }
  };

  const handleFile = (file) => {
    if (!file) return;
    setPaper((prev) => ({ ...prev, paperInfo: { ...prev.paperInfo, filename: file.name } }));
    setFile(file);
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (isNew && !myFile) {
      notifyError('Please choose a PDF file to upload');
      return;
    }
    setIsLoading(true);
    try {
      let response;
      if (!isNew) {
        response = await updatePaper(myPaper);
      } else {
        const formData = new FormData();
        formData.append('file', myFile);
        formData.append('paperData', JSON.stringify(myPaper));
        response = await addPapers(formData);
      }
      notifySuccess(response);
      navigate('/home');
    } catch (error) {
      notifyError(getErrorMessage(error));
      setIsLoading(false);
    }
  };

  if (loading) return <LoadingState variant="page" />;

  return (
    <>
      <PageHeader title={myPaper.paperID ? 'Edit Paper' : 'Add Paper'} />
      <Paper withBorder radius="md" p="xl" maw={720}>
        <form onSubmit={handleSubmit}>
          <Stack gap="md">
            <TextInput label="Title" name="paperInfo.title" value={myPaper.paperInfo.title} onChange={handleChange} required />

            {isNew && (
              <div>
                <Text size="sm" fw={500} mb={4}>
                  Paper (PDF){' '}
                  <Text span c="red">
                    *
                  </Text>
                </Text>
                <Dropzone
                  onDrop={(files) => handleFile(files[0])}
                  onReject={() => notifyError('Please choose a single PDF file')}
                  accept={PDF_MIME_TYPE}
                  maxFiles={1}
                  multiple={false}
                >
                  <Group justify="center" gap="lg" mih={120} style={{ pointerEvents: 'none' }}>
                    <Dropzone.Accept>
                      <TbUpload size={40} />
                    </Dropzone.Accept>
                    <Dropzone.Reject>
                      <TbX size={40} />
                    </Dropzone.Reject>
                    <Dropzone.Idle>
                      <TbFileTypePdf size={40} />
                    </Dropzone.Idle>
                    <div>
                      <Text size="lg">Drag a PDF here or click to choose</Text>
                      <Text size="sm" c="dimmed" mt={4}>
                        {myFile ? `Selected: ${myFile.name}` : 'No file chosen'}
                      </Text>
                    </div>
                  </Group>
                </Dropzone>
              </div>
            )}

            <TextInput
              label="Filename"
              value={myPaper.paperInfo.filename}
              readOnly
              description="Set from the uploaded file"
              placeholder="No file chosen"
            />

            <Textarea
              label="Description"
              name="paperInfo.description"
              value={myPaper.paperInfo.description || ''}
              onChange={handleChange}
              autosize
              minRows={8}
            />

            <Group justify="flex-end" mt="sm">
              <Button variant="default" onClick={() => navigate(-1)}>
                Cancel
              </Button>
              <Button type="submit" loading={isLoading}>
                Submit
              </Button>
            </Group>
          </Stack>
        </form>
      </Paper>
    </>
  );
}

export default PaperEdit;
