interface window{
    showSaveFilePicker(options?: {
        suggestedName?: string;
    }): Promise<FileSystemFileHandle>;
}