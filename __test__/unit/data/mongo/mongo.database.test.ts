import { jest } from '@jest/globals';
import mongoose from 'mongoose';
import { MongoDatabase } from '../../../../src/data/mongo/mongo.database';

describe('MongoDatabase', () => {
    beforeEach(() => {
        jest.spyOn(console, 'log').mockImplementation(() => {});
        jest.spyOn(console, 'warn').mockImplementation(() => {});
        jest.spyOn(console, 'error').mockImplementation(() => {});
    });

    it('should connect to MongoDB and register connection event listeners', async () => {
        const onSpy = jest
            .spyOn(mongoose.connection, 'on')
            .mockImplementation(() => mongoose.connection);
        const connectSpy = jest.spyOn(mongoose, 'connect').mockResolvedValue({
            connection: { host: 'localhost', port: 27017 },
        } as unknown as typeof mongoose);

        await MongoDatabase.connect({
            mongoUrl: 'mongodb://localhost:27017/uptask',
            dbName: 'uptask',
        });

        expect(onSpy).toHaveBeenCalledWith('error', expect.any(Function));
        expect(onSpy).toHaveBeenCalledWith('disconnected', expect.any(Function));
        expect(onSpy).toHaveBeenCalledWith('reconnected', expect.any(Function));
        expect(connectSpy).toHaveBeenCalledWith('mongodb://localhost:27017/uptask', {
            dbName: 'uptask',
            maxPoolSize: 10,
            serverSelectionTimeoutMS: 5000,
            autoIndex: true,
        });

        const errorHandler = onSpy.mock.calls.find((call) => call[0] === 'error')?.[1] as (
            err: Error,
        ) => void;
        const disconnectedHandler = onSpy.mock.calls.find(
            (call) => call[0] === 'disconnected',
        )?.[1] as () => void;
        const reconnectedHandler = onSpy.mock.calls.find(
            (call) => call[0] === 'reconnected',
        )?.[1] as () => void;

        errorHandler(new Error('socket fail'));
        disconnectedHandler();
        reconnectedHandler();

        expect(console.error).toHaveBeenCalled();
        expect(console.warn).toHaveBeenCalled();
        expect(console.log).toHaveBeenCalled();
    });

    it('should rethrow error when mongoose.connect fails', async () => {
        jest.spyOn(mongoose.connection, 'on').mockImplementation(() => mongoose.connection);
        jest.spyOn(mongoose, 'connect').mockRejectedValue(new Error('Connection refused'));

        await expect(
            MongoDatabase.connect({
                mongoUrl: 'mongodb://localhost:27017/uptask',
                dbName: 'uptask',
            }),
        ).rejects.toThrow('Connection refused');
    });

    it('should disconnect from MongoDB', async () => {
        const disconnectSpy = jest.spyOn(mongoose, 'disconnect').mockResolvedValue(undefined);

        await MongoDatabase.disconnect();

        expect(disconnectSpy).toHaveBeenCalledTimes(1);
    });
});
