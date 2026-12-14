import { saveAs } from "file-saver"
import { format } from "date-fns"
import { notifications } from "@mantine/notifications";
import { downloadPapersAPI } from "./Axios/DownloadAxios";
import { getErrorMessage, notifyError } from "../components/feedback";


export const downloadFile = async (id) => {
    const notificationId = notifications.show({
        loading: true,
        title: 'Downloading paper',
        message: 'Please wait while your file is processing…',
        autoClose: false,
        withCloseButton: false,
    });

    try {
        let response = await downloadPapersAPI(parseInt(id))
        const contentDispositionHeader = response.headers['content-disposition'];
        const filename = contentDispositionHeader.split(';')[1].trim().split('=')[1].replace(/"/g, '');

        const blob = new Blob([response.data], { type: "application/pdf" })
        saveAs(blob, filename)

        notifications.update({
            id: notificationId,
            loading: false,
            color: 'green',
            title: 'Download ready',
            message: filename,
            autoClose: 3000,
            withCloseButton: true,
        });
    } catch (error) {
        notifications.update({
            id: notificationId,
            loading: false,
            color: 'red',
            title: 'Download failed',
            message: 'An unknown error occurred.',
            autoClose: 5000,
            withCloseButton: true,
        });
    }
}

export const dateFormat = (date) => {
    const dateType = new Date(date)

    return (format(dateType, "dd/MM/yyyy"))
}

export const fullName = (paper) => {
    return paper.paperInfo.authorID.firstName + " " + paper.paperInfo.authorID.lastName
}

export const fullNameDetails = (userdetails) => {
    return userdetails.firstName + " " + userdetails.lastName;
}

// Shows the API's error message as a notification, then optionally navigates to `link`.
export const displayErrorMessage = (error, navigate, link) => {
    notifyError(getErrorMessage(error))

    if (link != null)
        navigate(link)
}
