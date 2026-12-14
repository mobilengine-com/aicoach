// Contains functions for interacting with the Mobilengine environment.

import { INTAKE_SITE_EU1 } from '@datadog/browser-core'
import { datadogRum, DefaultPrivacyLevel } from '@datadog/browser-rum';

// TODO: handle session timeout: would be nice to show a popup to the user 
//       where they can log in, and then continue to use the form.
//       Or just redirect to the login page instead of the infinite retry we
//       have now.

// TODO: use better backoff strategy
const retryTime = 1000;

export type UserKlang = "default" | "en" | "hu" | "pl" | "de" | "tr" | "nl" | "cs" | "ro" | "sk";

export type DbValue = string | number | null;

export type SubmittableValue =
    | string
    | number
    | boolean
    | null
    | undefined
    | Date
    | Submittable
    | SubmittableValue[];

export type Submittable = {
    [key: string]: SubmittableValue;
};

interface QueryResult {
    columns: string[]
    data: DbValue[][]
    toObjects<T>(): T[]
}

export interface SessionConfig {
    /**
     * The Mobilengine instance name.
     * 
     * It's the value of the <Name> element in the deployment config XML.
     */
    instanceName: string

    companyName: string

    /**
     * The company-local date when starting the session, formatted as "YYYY-MM-DDThh:mm:ss.SSSSSSS"
     */
    dtl: string

    /**
     * True, if the page was loaded embedded on iOS or Android.
     */
    embedded: boolean

    /**
     * The maximum allowed file upload size in bytes.
     * This is enforced by the server when uploading files.
     */
    fileuploadSizeLimit: number

    /** Whether the user has backoffice access */
    fBoUser: boolean,

    /** Whether the user has BI dashboard access */
    fBiUser: boolean,

    packageDisplayName: string | null
    packageName: string | null
    packageVer: string | null

    // various URLs used by the application
    urlBackoffice: string
    urlBif: string
    urlDiscard: string
    urlFProcessed: string
    urlFile: string
    urlFileUpload: string
    urlIcon: string
    urlIndex: string
    urlKeepAlive: string
    urlLogin: string
    urlLogout: string
    urlMultidownload: string
    urlSubmit: string
    urlQuery: string
    urlThumbnail: string
    urlTile: string
    urlWebsocket: string

    /**
     * The logged in user name.
     */
    user: string

    /**
     * The user's preferred language, as set on the user's settings page.
     */
    userLang: UserKlang

    /**
     * The Mobilengine version string, e.g. "58.1.21"
     */
    version: string

    /**
     * The webform session ID.
     */
    wesid: number

    /**
     * Cross-Site Request Forgery protection.
     * Many POST endpoints require the XSRF token to be sent in the header specified below.
     */
    xsrf: {
        headerName: string
        cookieName: string
        token: string
    }

    bugsnagConfig: {
        apiKey: string | null,
        endpoints: {
            notify: string,
            sessions: string
        },
        appVersion: string,
        metadata: {
            company: {
                name: string,
                solution: string | null,
            }
        },
        user: {
            id: string,
        },
        releaseStage: string
    }
}

export class Session {
    public config: SessionConfig
    private keepaliveTimer: number;

    constructor(config: SessionConfig) {
        this.config = config

        this.keepaliveTimer = window.setInterval(async () => {
            try {
                await fetch(config.urlKeepAlive);
            } catch {
                // ignore errors, just try again later
            }
        }, 60000);
    }

    /**
     * Ends the session.
     * 
     * @throws Error if the HTTP request fails.
     */
    async end(): Promise<void> {
        const response = await this.fetch2(this.config.urlDiscard, {
            method: "POST",
            headers: {
                [this.config.xsrf.headerName]: this.config.xsrf.token
            }
        });
        if (!response.ok) {
            throw new Error(`HTTP error when ending session: ${response.status} ${response.statusText}`);
        }

        clearInterval(this.keepaliveTimer);
    }

    /**
     * Submits data to the server.
     * 
     * @param params An object containing submission parameters.
     * @param params.mobilengineConfig The config object returned by startSession().
     * @param params.guidRdt The result GUID. Don't reuse this value, otherwise the submission will not be processed.
     * @param params.rfs The name of the RFS to start on the server. It will get the submission in the `params` global.
     * @param params.mediaIds The media IDs to include in the submission. The files will processed and moved to the media store with these IDs.
     * @param params.data Any additional data to submit.
     * @param params.waitForProcessing If true, the function will wait until the server runs the RFS before returning.
     */
    async submit(params: {
        guidRdt: string
        rfs: string
        mediaIds?: string[]
        data?: Submittable,
        waitForProcessing?: boolean
    }): Promise<{ success: boolean }> {
        const vital = datadogRum.startDurationVital('wait_for_submit');
        try {
            const { rfs, data, waitForProcessing } = params;
            let { guidRdt, mediaIds } = params;
            guidRdt = guidRdt.replaceAll("-", "");
            mediaIds = mediaIds?.map(id => id.replaceAll("-", ""));
            const response = await this.fetch2(this.config.urlSubmit, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    [this.config.xsrf.headerName]: this.config.xsrf.token
                },
                body: JSON.stringify({
                    $wesid: this.config.wesid,
                    $guidRdt: guidRdt,
                    $rfs: rfs,
                    $mediaIds: mediaIds ?? [],
                    ...data ?? {}
                })
            });

            if (!response.ok) {
                throw new Error(`HTTP error when submitting: ${response.status} ${response.statusText}`);
            }

            // TODO: also use the websocket to wait for processing
            while (waitForProcessing) {
                const response = await this.fetch2(this.config.urlFProcessed + "?guidRdt=" + guidRdt);
                const fproc = await response.json()
                if (fproc.rfsed) {
                    return { success: fproc.success };
                }
                await sleep(retryTime);
            }

            return { success: true };
        } finally {
            datadogRum.stopDurationVital(vital);
        }
    }

    /**
     * Uploads a file in chunks to the server.
     * 
     * @param guidRdt The result GUID to which the file is associated.
     * @param guidFile The mediaId to use for uploading the file.
     * @param file The file to upload.
     * @param shouldCancelFunction Function called before each chunk upload; return true to cancel upload.
     * @param onChunkUploadedFunction Function called after each chunk upload; receives chunkNumber and totalChunks.
     * @returns true if the file was uploaded successfully, false if the upload was cancelled.
     */
    async uploadFile(guidRdt: string, guidFile: string, file: File, shouldCancelFunction?: (file: File) => boolean, onChunkUploadedFunction?: (chunkNumber: number, totalChunks: number) => void): Promise<boolean> {
        const vital = datadogRum.startDurationVital('file_upload');
        try {
            guidRdt = guidRdt.replaceAll("-", "");
            guidFile = guidFile.replaceAll("-", "");

            const limit = this.config.fileuploadSizeLimit;
            if (file.size > limit) {
                throw new Error(`File size exceeds the maximum allowed size of ${limit} bytes.`);
            }

            const chunkSize = 1024 * 1024;
            const totalChunks = Math.ceil(file.size / chunkSize);

            const uploadChunk = async (chunkNumber: number, chunkData: Blob) => {
                const formData = new FormData();
                formData.append("GuidRdt", guidRdt);
                formData.append("GuidPhoto", guidFile);
                formData.append("Filn", file.name);
                const photo = file.name.toLowerCase().endsWith(".jpg")
                    || file.name.toLowerCase().endsWith(".jpeg")
                    || file.name.toLowerCase().endsWith(".png");
                formData.append("OfPhoto", photo.toString());
                formData.append("Wesid", this.config.wesid.toString());
                formData.append("flowIdentifier", guidFile);
                formData.append("flowFilename", file.name);
                formData.append("flowChunkSize", chunkSize.toString());
                formData.append("flowChunkNumber", chunkNumber.toString());
                formData.append("flowTotalSize", file.size.toString());
                formData.append("flowTotalChunks", totalChunks.toString());
                formData.append("file", new Blob([chunkData]));

                const response = await this.fetch2(this.config.urlFileUpload, {
                    method: "POST",
                    headers: {
                        [this.config.xsrf.headerName]: this.config.xsrf.token
                    },
                    body: formData
                });

                if (!response.ok) {
                    throw new Error(`Failed to upload chunk ${chunkNumber}: ${response.status} ${response.statusText}`);
                }
            }

            for (let chunkNumber = 1; chunkNumber <= totalChunks; chunkNumber++) {
                if (shouldCancelFunction && shouldCancelFunction(file)) {
                    return false;
                }
                const start = (chunkNumber - 1) * chunkSize;
                const end = Math.min(start + chunkSize, file.size);
                const chunkData = file.slice(start, end);
                await uploadChunk(chunkNumber, chunkData);
                if (onChunkUploadedFunction) {
                    onChunkUploadedFunction(chunkNumber, totalChunks);
                }
            }

            return true;
        } finally {
            datadogRum.stopDurationVital(vital);
        }
    }

    private static objectsFromRows<T>(queryResult: QueryResult): T[] {
        return queryResult.data.map(row => {
            const obj: Record<string, DbValue> = {};
            queryResult.columns.forEach((col, idx) => {
                obj[col] = row[idx];
            });
            return obj;
        }) as T[];
    }

    /**
     * Executes a SQL query against the refdata in the session.
     * 
     * @param sql The query to run.
     * @param parameters The query parameters, if any.
     * @param refresh If true, the rsnaps are refreshed before running the query.
     * @returns The query result.
     * @throws Error if the HTTP request fails or if an SQL error occurs.
     */
    async query(sql: string, parameters: { [key: string]: DbValue } = {}, refresh = false): Promise<QueryResult> {
        datadogRum.addAction('sql_query', { sql, refresh });

        const response = await this.fetch2(this.config.urlQuery, {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
                [this.config.xsrf.headerName]: this.config.xsrf.token
            },
            body: JSON.stringify({
                wesid: this.config.wesid,
                sql,
                parameters,
                refresh: !!refresh
            })
        });

        if (!response.ok) {
            const error = new Error(`HTTP error! status: ${response.status} ${response.statusText}`);
            datadogRum.addError(error, { context: { sql: sql } });
            throw error;
        }

        const result = await response.json();
        result.toObjects = <T>(): T[] => Session.objectsFromRows<T>(result);
        if (result.error) {
            throw new Error(`SQL error: ${result.error}`);
        }
        return result;
    }

    /**
     * Starts a new session.
     * 
     * @throws Error if the HTTP request fails.
     * @returns Session & config information returned by the server.
     */
    static async start(): Promise<Session> {
        const url = new URL(window.location.href);
        const segments = url.pathname.split('/').filter(Boolean);
        segments.push("startSession");
        url.pathname = '/' + segments.join('/');
        url.search = "";

        let response: Response;
        while (true) {
            response = await fetch(url.toString(), {
                method: "POST"
            });

            if (response.type === "error") {
                await sleep(retryTime);
                continue;
            }

            break;
        }

        if (!response.ok) {
            throw new Error(`HTTP error when starting session: ${response.status} ${response.statusText}`);
        }

        const config = await response.json() as SessionConfig;

        datadogRum.setUser({ id: config.user });
        datadogRum.setGlobalContextProperty('releaseStage', config.bugsnagConfig.releaseStage);
        datadogRum.setGlobalContextProperty('instanceName', config.instanceName);
        datadogRum.setGlobalContextProperty('companyName', config.companyName);
        datadogRum.setGlobalContextProperty('packageName', config.packageName);
        datadogRum.setGlobalContextProperty('packageVer', config.packageVer);
        datadogRum.setGlobalContextProperty('mobilengineVersion', config.version);
        datadogRum.setGlobalContextProperty('wesid', config.wesid);

        return new Session(config);
    }

    /**
     * Fetch wrapper with retry and auth handling.
     */
    private async fetch2(...args: Parameters<typeof fetch>): Promise<Response> {
        while (true) {
            const response = await fetch(...args);
            if (response.type === "error") {
                // network error, retry
                await sleep(retryTime);
                continue;
            }

            if (response.status === 503) {
                // site is being updated, retry
                await sleep(retryTime);
                continue;
            }

            // TODO: do we need X-Mebo-Error check here too?
            if (response.status === 401 && response.headers.get('X-Mebo-Error') === 'AUTH_NEEDED') {
                window.location.href = this.config.urlLogin + "?returnUrl=" + encodeURIComponent(window.location.href);
            }

            return response;
        }
    }

    /**
     * Gets the URL of an icon by name.
     * 
     * @param iconName The icon name.
     * @returns The URL for accessing the icon.
     */
    public iconUrl(iconName: string): string {
        return this.config.urlIcon + "/" + encodeURIComponent(iconName);
    }

    /**
     * Returns the URL of a thumbnail for the given media ID.
     * 
     * @param mediaId The media ID of the image you want the thumbnail for.
     * @returns The URL for accessing the thumbnail.
     */
    public thumbnailUrl(mediaId: string): string {
        return this.config.urlThumbnail + "/" + encodeURIComponent(mediaId);
    }

    /**
     * Generates a URL for accessing a file in the media store.
     * 
     * @param mediaId The media ID of the file.
     * 
     * @param filn Optional file name; the browser displays this when viewing a 
     * PDF, or when downloading.
     * 
     * @param download If true, the response will have a Content-Disposition 
     * header to trigger download in the browser. Otherwise, the browser may 
     * display the file (e.g. PDF) instead of downloading it.
     * 
     * @returns The URL for accessing the file.
     */
    public fileUrl(mediaId: string, filn?: string, download?: boolean): string {
        let url = this.config.urlFile + "/" + encodeURIComponent(mediaId);
        if (filn) {
            url += "/" + encodeURIComponent(filn)
        }
        if (download) {
            url += "?download=true"
        }
        return url;
    }

    /** 
     * Returns the URL for a form by name.
     * 
     * @param formName The name of the form.
     * @returns The URL for accessing the form.
     */
    public formUrl(formName: string): string {
        return this.config.urlIndex + "form/" + encodeURIComponent(formName);
    }

    /** 
     * Opens a form by name. This ends the current session and navigates to the new form.
     * 
     * @param formName The name of the form to open.
     */
    public async openForm(formName: string): Promise<void> {
        try {
            await this.end();
        } catch (e) {
            console.warn("Error ending session when opening form", e);
        }
        window.location.href = this.formUrl(formName);
    }
}

/**
 * Sleeps for the specified number of milliseconds.
 * 
 * @param ms Number of milliseconds to sleep.
 */
export async function sleep(ms: number): Promise<void> {
    return new Promise(resolve => setTimeout(resolve, ms));
}

if (typeof __DATADOG_CONFIG__ !== 'undefined') {
    const fullConfig = {
        env: 'dev',
        site: INTAKE_SITE_EU1,
        version: __APP_VERSION__,
        sessionSampleRate: 100,
        sessionReplaySampleRate: 20,
        trackBfcacheViews: true,
        defaultPrivacyLevel: DefaultPrivacyLevel.MASK_USER_INPUT,

        // override and extend the above from build time config
        ...__DATADOG_CONFIG__
    }
    datadogRum.init(fullConfig);
}

/**
 * Add a custom error to Datadog RUM with the given message and context.
 * 
 * @param error The error to add. Should be an Error so that a stack trace is 
*               available, but can also be a string for convenience.
 * @param context Optional additional context to include with the error.
 */
export const addError = (error: Error | string, context?: Record<string, unknown>) => {
    if (typeof error === 'string') {
        error = new Error(error);
    }
    datadogRum.addError(error, context);
};