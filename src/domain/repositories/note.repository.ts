export abstract class NoteRepository {
    abstract deleteByTask(taskId: string): Promise<void>;
}
