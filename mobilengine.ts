// noinspection JSUnusedGlobalSymbols

export {}

declare global {

    /** Boolean value */
    class bool {
        /** Converts the specified string representation of a logical value to its boolean equivalent, returns undefined if the conversion fails. */
        static Parse(st: string): boolean | undefined;
    }

    interface Boolean {
        /** Converts the value to its equivalent string representation. */
        ToString(): string;
    }

    /** Represents date coming from database.
     You need to explicitly designate dtdb to either dtl or dtu (using DeclareFoo) in order to use it.
     You need to explicitly convert dtl or dtu to dtdb before writing it to the database (using FooToDtdb).
     NOTE: these methods will not perform actual timezone conversion hence dtl.DtlToDtdb().DeclareAsDtu() will fail. */
    interface dtdb {
        /** Declares the value as dtu. */
        DeclareAsDtu(): dtu;

        /** Declares the value as dtl. */
        DeclareAsDtl(): dtl;
    }

    /** Datetime format */
    class dtf {
        /** Create a Dtf from a string. */
        static Parse(rv: string): dtf;
    }

    /** Datetime (Company local timezone) */
    class dtl {
        /** Creates a new dtl object with the specified year, month, day, hour, minute, second, and millisecond. */
        static New(year: number, month: number, day: number, hour: number, minute: number, second: number, millisecond: number): dtl;

        /** Creates a new dtl object that is set to the current date and time on this computer, expressed as company local time. */
        static Now(): dtl;

        /** Converts the specified string representation of a date and time to its dtl equivalent using the specified format information. Returns undefined if the conversion fails. */
        static Parse(rvDtf: dtf, st: string): dtl | undefined;
    }

    interface dtl {
        /** Converts the specified dtl value to its dtdb equivalent. */
        DtlToDtdb(): dtdb;

        /** Converts the specified dtl value to its dtu equivalent. */
        DtlToDtu(): dtu;

        /** Returns a new dtl that adds the specified number of years to the value of this object. */
        DtlAddYears(cyear: number): dtl;

        /** Returns a new dtl that adds the specified number of months to the value of this object. */
        DtlAddMonths(cmonth: number): dtl;

        /** Returns a new dtl that adds the specified number of days to the value of this object. */
        DtlAddDays(cday: number): dtl;

        /** Returns a new dtl that adds the specified number of hours to the value of this object. */
        DtlAddHours(chour: number): dtl;

        /** Returns a new dtl that adds the specified number of minutes to the value of this object. */
        DtlAddMinutes(cmoh: number): dtl;

        /** Returns a new dtl that adds the specified number of seconds to the value of this object. */
        DtlAddSeconds(csecond: number): dtl;

        /** Returns a new dtl that adds the specified number of milliseconds to the value of this object. */
        DtlAddMilliseconds(cmillis: number): dtl;

        /** Returns the start of the day. */
        StartOfDay(): dtl;

        /** Returns the start of the month. */
        StartOfMonth(): dtl;

        /** Returns the start of the year. */
        StartOfYear(): dtl;

        /** Returns the day of the week: 0-6, with Sunday as 0 and Saturday as 6 */
        DayOfWeek(): number;

        /** Returns the week of the year defined by ISO 8601 */
        WeekOfYear(): number;

        /** Returns difference between dates as a timespan */
        Diff(dtlOther: dtl): timespan;

        /** Returns the date created by adding the timespan to this date */
        Add(timespan: timespan): dtl;

        /** Returns the date created by subtracting the timespan from this date */
        Subtract(timespan: timespan): dtl;

        /** Converts the value of the current dtl object to its equivalent string representation using the specified format. */
        Format(rvDtf: dtf): string;

        /** No docs */
        Year: number;
        /** No docs */
        Month: number;
        /** No docs */
        Day: number;
        /** No docs */
        Hour: number;
        /** No docs */
        Minute: number;
        /** No docs */
        Second: number;
        /** No docs */
        Millisecond: number;
    }

    /** Datetime (UTC) */
    class dtu {
        /** Creates a new dtu object with the specified year, month, day, hour, minute, second, and millisecond. */
        static New(year: number, month: number, day: number, hour: number, minute: number, second: number, millisecond: number): dtu;

        /** Creates a new dtu object that is set to the current date and time on this computer, expressed as the UTC time. */
        static Now(): dtu;

        /** Converts the specified string representation of a date and time to its dtu equivalent using the specified format information. Returns undefined if the conversion fails. */
        static Parse(rvDtf: dtf, st: string): dtu | undefined;
    }

    interface dtu {
        /** Converts the specified dtu value to its dtdb equivalent. */
        DtuToDtdb(): dtdb;

        /** Converts the specified dtu value to its dtl equivalent. */
        DtuToDtl(): dtl;

        /** Returns a new dtu that adds the specified number of years to the value of this object. */
        DtuAddYears(cyear: number): dtu;

        /** Returns a new dtu that adds the specified number of months to the value of this object. */
        DtuAddMonths(cmonth: number): dtu;

        /** Returns a new dtu that adds the specified number of days to the value of this object. */
        DtuAddDays(cday: number): dtu;

        /** Returns a new dtu that adds the specified number of hours to the value of this object. */
        DtuAddHours(chour: number): dtu;

        /** Returns a new dtu that adds the specified number of minutes to the value of this object. */
        DtuAddMinutes(cmoh: number): dtu;

        /** Returns a new dtu that adds the specified number of seconds to the value of this object. */
        DtuAddSeconds(csecond: number): dtu;

        /** Returns a new dtu that adds the specified number of milliseconds to the value of this object. */
        DtuAddMilliseconds(cmillis: number): dtu;

        /** Returns the start of the day. */
        StartOfDay(): dtu;

        /** Returns the start of the month. */
        StartOfMonth(): dtu;

        /** Returns the start of the year. */
        StartOfYear(): dtu;

        /** Returns the day of the week: 0-6, with Sunday as 0 and Saturday as 6 */
        DayOfWeek(): number;

        /** Returns the week of the year defined by ISO 8601 */
        WeekOfYear(): number;

        /** Returns difference between dates as a timespan */
        Diff(dtuOther: dtu): timespan;

        /** Returns the date created by adding the timespan to this date */
        Add(timespan: timespan): dtu;

        /** Returns the date created by subtracting the timespan from this date */
        Subtract(timespan: timespan): dtu;

        /** Converts the value of the current dtu object to its equivalent string representation using the specified format. */
        Format(rvDtf: dtf): string;

        /** No docs */
        Year: number;
        /** No docs */
        Month: number;
        /** No docs */
        Day: number;
        /** No docs */
        Hour: number;
        /** No docs */
        Minute: number;
        /** No docs */
        Second: number;
        /** No docs */
        Millisecond: number;
    }

    /** Event table. Event tables can be created using the 'using eventtab foo' syntax */
    interface eventtable {
        /** 
         * Returns the list of pending events from the eventtab matching the criteria specified in the filter parameter. 
         * Each returned event is converted to an object.
         */
        Read(filter: Record<string, any>): Record<string, any>[];

        /** 
         * Creates a pending event with the specified values in the eventtab. 
         * Error occurs if the table already contains an event with the same values. 
         * Error occurs if the user column is not specified or null.
         */
        Create(row: Record<string, any>): void;

        /**
         * Cancels a pending event with the specified values in the table.
         * An error occurs if *filter* does not match exactly one event.
         */
        Cancel(filter: Record<string, any>): void;
    }

    /** Represents an opened Excel file. */
    class excel {
        /** Initializes a new empty Excel document object. */
        static New(): excel;

        /** Open an Excel file from a fileref.

         Returns an Excel object, representing the opened file.
         The same Excel file may be opened multiple times.
         Throws an error if the file is not a valid XLSX file, XLS files are not supported.

         Avoid opening too many Excel files at once, to conserve memory.
         Use the `Close()` method to close a file after use.

         All remaning opened Excel files will be closed at the end of the script execution. */
        static FromFileref(fileref: fileref): excel;

        /** Converts an Excel date (represented as a number) to a Dtdb.

         Sometimes the `GetValue()` method may return a number, even if the cell is formatted as a date.
         This should only happen for exotic date formats.

         In that case, you can use this method to convert the number returned by `GetValue()` to a `dtdb`. */
        static ExcelDateToDtdb(dateAsNumber: number): dtdb;
    }
    
    type ExcelColor =
        "Black" | "White" | "Red" | "BrightGreen" | "Blue" | "Yellow" | "Pink" | "Turquoise" | "DarkRed" | "Green" | 
        "DarkBlue" | "DarkYellow" | "Violet" | "Teal" | "Grey25Percent" | "Grey50Percent" | "CornflowerBlue" | 
        "Maroon" | "LemonChiffon" | "Orchid" | "Coral" | "RoyalBlue" | "LightCornflowerBlue" | "SkyBlue" | 
        "LightTurquoise" | "LightGreen" | "LightYellow" | "PaleBlue" | "Rose" | "Lavender" | "Tan" | "LightBlue" | 
        "Aqua" | "Lime" | "Gold" | "LightOrange" | "Orange" | "BlueGrey" | "Grey40Percent" | "DarkTeal" |
        "SeaGreen" | "DarkGreen" | "OliveGreen" | "Brown " | "Plum" | "Indigo" | "Grey80Percent" | "Automatic";
    
    /** Represents a cell style in Excel. */
    type CellStyle = {
        /** The name of the font to use. Please use generally available fonts. Default: Calibri */
        font?: string;

        /** String enum, color name of one of the predefined colors, see documentation. */
        fontColor?: ExcelColor;

        /** Font size in pt as seen in Excel. Can be a non-integer. */
        fontHeight?: number;

        /** Specifies whether the text should be bold. */
        bold?: boolean;

        /** Specifies whether the text should be italic. */
        italic?: boolean;

        /** Specifies whether the text should be strikethrough. */
        strikethrough?: boolean;

        /** Specifies whether the text should be underlined. */
        underlined?: boolean;

        /** Date or number or other format string, see documentation. */
        format?: string;

        /** The alignment of the cell's content */
        alignment?: 'General' | 'Left' | 'Center' | 'Right' | 'Justify' | 'Fill' | 'Distributed';

        /** Whether to wrap text in the cell. */
        wrapText?: boolean;

        /** String enum, color name of one of the predefined colors, see documentation. */
        backgroundColor?: ExcelColor;
    }

    interface excel {
        /** Returns the value of the cell.

         The first valid row/column number is 0.
         Formula cells return the last calculated value of the formula.
         Blank cells and error cells return null.
         Null is also returned if you address a cell outside the sheet's range.
         Negative row/column parameters throw an error.
         Referring to a non-existent sheet also throws an error. */
        GetValue(sheetName: string, row: number, column: number): any;

        /** Returns a list containing the names of the worksheets in the Excel file. */
        SheetNames(): string[];

        /** Closes (frees memory used by) the Excel document. */
        Close(): void;

        /** Returns the number of rows on a sheet.

         Referring to a non-existent sheet also throws an error. */
        RowCount(sheetName: string): number;

        /** Returns the number of columns on a sheet.

         Referring to a non-existent sheet also throws an error. */
        ColumnCount(sheetName: string): number;

        /** Adds a sheet to Excel with given name and returns the name */
        AddSheet(sheetName: string): string;

        /** Sets the value of a cell on a given sheet.

         The first valid row/column number is 0.
         Negative row/column parameters throw an error.
         Referring to a non-existent sheet also throws an error. */
        SetValue(sheetName: string, row: number, column: number, value: boolean | number | dtdb | dtu | dtl | timespan | string | null): void;

        /** Sets the style and format of a cell on a given sheet
         The first valid row/column number is 0.
         Negative row/column parameters throw an error.
         Referring to a non-existent sheet also throws an error. */
        // TODO: use CellStyle type
        SetStyle(sheetName: string, row: number, column: number, mapStyle: Record<string, any>): void;

        /** Sets the column width on a given sheet for a column. Column size is in `0` character width of the default Excel font.

         The first valid column number is 0.
         Negative column parameters throw an error.
         Referring to a non-existent sheet also throws an error. */
        SetColumnWidth(sheetName: string, column: number, cChar: number): void;

        /** Save the Excel document to the media store.

         The parameter is the file name, can be null in typescript, then it will be `document.xlsx`.
         Returns the mediaId of the created file. */
        Store(filename: string): string;
    }

    /** File reference. */
    class fileref {
        /** Create a new fileref from a mediaId (guid as a string) and a priority (int) */
        static New(mediaId: string, priority: number): fileref;

        /** Parse the fileref from a string representation, 'guid|priority' */
        static Parse(fileref: string): fileref;

        /** Find files in the mediaStore by name */
        static FindByName(fileName: string, matchType: string): fileref[];

        /** Store a file in the media store, returns a fileref to it */
        static Store(data: ArrayBufferLike, fileName: string): fileref;
    }

    interface fileref {
        /** Returns a boolean indicating whether the referenced file exists */
        Exists(): boolean;

        /** Returns the original filename of the file, if known. */
        Filename(): string;

        /** Returns the size of the file, or -1 if the file doesn't exist. */
        Size(): number;

        /** Returns the all-lowercase SHA-1 checksum for the file. May be null for older files (uploaded before checksums) */
        Checksum(): string;

        /** Format the fileref into its string representation, 'guid|priority' */
        ToString(): string;

        /** Get the mediaId from the fileref */
        MediaId(): string;

        /** Get the priority of the fileref */
        Priority(): number;

        /** Deletes the stored file behind fileref */
        Delete(fForced: boolean): void;

        /** Reads the file. */
        Read(): ArrayBuffer;

        /** Reads the file, and calculates the hash of the file with the QuickXorHash algorithm, 
         * which is the same that sharepoint uses.  */
        QuickXorHash(): string;
    }
    
    type Nuf = {
        decimalSeparator?: string;
        groupSeparator?: string;
        groupSize?: number;
        prefix?: string;
        postfix?: string;
        maxFraction?: number;
    }

    /** Double precision floating point value */
    class float {
        /** Returns positive infinity. */
        static PositiveInfinity(): number;

        /** Returns negative infinity. */
        static NegativeInfinity(): number;

        /** Returns a value that is not a number (NaN). */
        static NaN(): number;

        /** Converts the string representation of a number to its floating-point number equivalent. Returns undefined if the conversion fails. */
        static Parse(st: string): number | undefined;

        /** Converts the string representation of a number to its floating-point number equivalent, returns undefined if the conversion fails. */
        static ParseNuf(rvnuf: Nuf, st: string): number | undefined;

        /** Returns a random value in the interval [0, 1) */
        static Random(): number;
    }

    /** Globally unique identifier */
    class guid {
        /** Generates a new Guid value. */
        static Generate(): guid;

        /** Converts the string representation of a GUID to the equivalent Guid value. Returns undefined if the conversion fails. */
        static Parse(st: string): guid | undefined;
    }

    interface guid {
        /** Returns a string representation of the value in the format of 32 digits: f8903fa1a9ed4ce5bf0f83b96413109e */
        ToStringN(): string;

        /** Returns a string representation of the value in the format of 32 digits separated by hyphens: f8903fa1-a9ed-4ce5-bf0f-83b96413109e */
        ToStringD(): string;

        /** Returns a string representation of the value in the format of 32 digits separated by hyphens, enclosed in brackets: {f8903fa1-a9ed-4ce5-bf0f-83b96413109e} */
        ToStringB(): string;
    }

    /** Represents an image in memory. */
    class image {
        /** Load an image from a file in the media store.

         JPEG and PNG images are supported, other image formats may or may not work. */
        static FromFileref(fileref: fileref): image;

        /** Load an icon in the solution as an image.

         Returns undefined if the solution doesn't contain an icon with the specified name.
         Icon names are case-sensitive. */
        static FromIcon(iconName: string): image;
    }
    
    type ImageDrawShapeStyle = {
        /** 
         * The kind of shape to draw. 
         * One of `disk`, `square`, `triangle` or `rhombus`.
         * The `shape` may have an optional `full_`, `open_` or `dashed_` prefix.
         */
        // TODO: use this type:
        // 'disk' | 'square' | 'triangle' | 'rhombus' |
        // 'open_disk' | 'open_square' | 'open_triangle' | 'open_rhombus' |
        // 'dashed_disk' | 'dashed_square' | 'dashed_triangle' | 'dashed_rhombus' |
        // 'full_disk' | 'full_square' | 'full_triangle' | 'full_rhombus';
        shape?: string,
        
        /** 
         * The line width for the outline of the *open_...* or *dashed_...* shape, in pixels.
         * The default is 1.
         */
        lineWidth?: number,
        
        /** A string containing a hex CSS color, the default is black. */
        color?: string,
        
        /** The icon to draw inside the shape. */
        icon?: image
    }
    
    type ImageDrawPolygonStyle = {
        /** The shape of the polygon */
        shape?: 'shape' | 'dashedShape' | 'cloud';
        
        /** 
         * The width of the line to draw.
         * 
         * The default is 1 pixel.
         */
        lineWidth?: number;

        /**
         * The color must be a CSS hex color, like `#FFF` or ``AABBCC``.
         * Alpha components are not supported.
         * The default is black.
         */
        color?: string;

        /**
         * When `shape` is cloud, determines the radius of the arcs that the cloud is composed of.
         * The default is 10 pixels.
         */
        radius?: number;
    }

    interface image {
        /** Save the image to the media store.

         The type parameter can be 'png' or 'jpg'.
         Returns the mediaId of the created file. */
        Store(type: 'png' | 'jpg'): string;

        /** Free the memory used for storing this image.

         The image won't be usable after closing. */
        Close(): void;

        /** Replaces the image with a part of it.

         The `topLeftX` and `topLeftY` coordinates specify the top-left of the cropped rectangle,
         and the `width` and `height` specify the size of the cropped rectangle.

         The function tries hard to crop a rectangle with the specified size.
         If the x/y coordinates are negative, they are increased to zero.
         If the x+width/y+height values are off the image, the x and y coordinates
         are decreased until this is not the case.
         If the width/height are larger than the image's size, they are decreased
         to match the image's width/height.

         The width and height values must be positive. */
        Crop(topLeftX: number, topLeftY: number, width: number, height: number): void;

        /** Draws a shape on the image.

         The `centerX` and `centerY` coordinates specify the center of the shape.

         The `size` specifies the radius (or whatever is analogous) for the shape;
         so the shape will take up about `size / 2` pixels around the center.

         The style parameter defines details about the shape to be drawn. */
        DrawShape(centerX: number, centerY: number, size: number, style: ImageDrawShapeStyle): void;

        /** Draws a polygon on the image.

         The `points` parameter must be a list containing the points for the polygon.
         The list must contain at least 3 points.

         The `style` parameter specifies how to draw the polygon.

         The origin of the coordinate system is in the top-left corner.
         All units are pixels. */
        DrawPolygon(points: PointXY[], style: ImageDrawPolygonStyle): void;

        /** Resizes this image.

         The `width` and `height` parameters specify the new size of this image. */
        Resize(width: number, height: number): void;

        /** Draws an image on this image.

         The `image` parameter specifies an image to draw on this image.

         The `x` and `y` coordinates specify the top-left of the area where the image will be drawn.
         It's valid to place the image outside the bounds of this image. */
        DrawImage(image: image, topLeftX: number, topLeftY: number): void;

        /** Creates a copy of this image.

         Cropping and drawing changes the image.
         This is useful if you want to make multiple modifications from the same source image,
         like cropping the same rendered PDF page.
         The cloned image needs to be closed independently of the source image. */
        Clone(): image;

        /** Rotates this image.

         The `angle` parameter specifies the angle of the rotation, in degrees.
         Positive rotation is interpreted as clockwise, negative is anti-clockwise.
         The angle must be a multiple of 90. */
        Rotate(angle: number): void;

        /** The width of the image, in pixels.
         Contains 0 if the image is closed. */
        Width: number;
        /** The height of the image, in pixels.
         Contains 0 if the image is closed. */
        Height: number;
    }

    /** 32-bit signed integer */
    class int {
        /** Converts the string representation of a number to integer equivalent, returns undefined if the conversion fails. */
        static Parse(st: string): number | undefined;

        /** Converts the string representation of a number to integer equivalent, returns undefined if the conversion fails. */
        static ParseNuf(rvnuf: Nuf, st: string): number | undefined;
    }

    /** Represents a list of values. Values can be of any type (rv). */
    class list extends Array {
        /** 
         * Initializes a new list object.
         * 
         * Do not use, use `any[]` or `<type>[]` instead. */
        static New(): any[];
    }

    /** Represents a list of labelled values. Values are labelled with strings. Values can be of any type (rv). */
    class map extends Object {
        /** 
         * Initializes a new object. 
         * 
         * Do not use, use an object literal {...} or a more specific type instead.
         */
        static New(): Record<any, any>;
    }

    interface map {
        [x: string]: any
    }

    interface Object {
        /** 
         * Initializes a new object based this one. 
         * 
         * Do not use, use the spread operator `{...this}` instead. */
        Clone(): Record<any, any>;

        /** 
         * Determines whether the object contains the specified key.
         * 
         * Do not use, use the `hasOwnProperty()` function instead.
         */
        ContainsKey(key: string): boolean;

        /** 
         * Gets the number of key/value pairs contained in the object.
         * 
         * Do not use, use `Object.keys(this).length` instead. */
        Count(): number;

        /** 
         * Removes all keys and values. 
         */
        Clear(): void;

        /** 
         * Returns the value associatied with the specified key. 
         * An error occures if the key does not exist. 
         * 
         * Do not use, use the [] operator.
         */
        GetAt(key: string): any;

        /** 
         * Associatied the specified key with the given value in this object. 
         * 
         * Do not use, use the [] operator. */
        SetAt(key: string, item: any): void;

        /** 
         * Returns the list of keys from the object.
         * 
         * Do not use, use Object.keys() instead. */
        Keys(): any[];

        /** 
         * Returns the contents of the object and the other combined in a new one.
         * The repeated keys will use the second object's value. 
         * 
         * Do not use, use the spread operator `{...this, ...other}` instead.
         */
        Concat(other: Record<any, any>): Record<any, any>;
    }

    /** Pdf file with info. */
    class pdf {
        /** Pdf from fileref */
        static FromFileref(fileref: fileref): pdf;

        /** Pdf from reportviewId */
        static FromReportviewId(reportviewId: string): pdf;

        /** Merges multiple pdf files into one report or file */
        static Merge(rvPdfs: pdf[], outputPdfName: string, outputType: string): string;

        /** Measure the area needed to draw the specified text.

         The `text` parameter specifies the size of the text to be measured. Lines are broken at spaces, and
         newline characters are supported, just like with the `AddFreeTextAnnotation` method.

         The `maxWidth` parameter specifies the maximum width of the text area, specified in points. Long lines
         are broken up at space characters to try and not exceed `maxWidth`. If the text contains long
         unbreakable words the actual measured width of the text will exceed `maxWidth`.

         The `style` parameter is a specifies font parameters.

         The method returns the `width` and `height` of the minimum area needed to render the text on the PDF. */
        static MeasureText(text: string, maxWidth: number, style: AnnotationTextStyle): { width: number, height: number };
    }
    
    type PageSize = {
        width: number
        height: number
        ptWidth: number
        ptHeight: number
    }

    type ShapeAnnotationStyle = {
        /** The color of the shape, a CSS hex color, like `#FFF` or ``AABBCC``. Alpha components are not supported. */
        color?: string;

        /** 
         * Specifies the kind of shape: `disk`, `square`, `triangle` or `rhombus`.
         * The `shape` may have an optional `full_`, `open_` or `dashed_` prefix.
         * The default is `full_disk`.
         */
        // TODO: use this type:
        // 'disk' | 'square' | 'triangle' | 'rhombus' |
        // 'open_disk' | 'open_square' | 'open_triangle' | 'open_rhombus' |
        // 'dashed_disk' | 'dashed_square' | 'dashed_triangle' | 'dashed_rhombus' |
        // 'full_disk' | 'full_square' | 'full_triangle' | 'full_rhombus';
        shape?: string;

        /** The thickness of the outline when the shape is prefixed with `open_` or `dashed_`. */
        lineWidth?: number;
        
        /** The icon to draw inside the shape. */
        icon?: image;
    }
    
    type PolygonAnnotationStyle = {
        /** The color of the shape, a CSS hex color, like `#FFF` or ``AABBCC``. Alpha components are not supported. */
        color?: string;

        /** 
         * Specifies the kind of shape: `shape`, `dashed-shape` or `cloud`.
         * The `shape` is the default.
         */
        shape?: 'shape' | 'dashed-shape' | 'cloud';

        /** The width of the line to draw. */
        lineWidth?: number;

        /** 
         * When `shape` is cloud, determines the radius of the arcs that the cloud is composed of.
         * 
         * The default is 10 points.
         */
        radius?: number;
    }
    
    type BorderWidths = {
        top?: number;
        bottom?: number;
        left?: number;
        right?: number;
    }
    
    interface AnnotationTextStyle {
        /** The name of the font to use.
         *
         * Default: Helvetica */
        fontFamily?: string;

        /** The em-size of the font in points.
         *
         * Default: 12 */
        fontSize?: number;

        /** Specifies whether the text should be bold.
         *
         * Default: false */
        bold?: boolean;

        /** Specifies whether the text should be italic.
         *
         * Default: false */
        italic?: boolean;

        /** Specifies whether the text should be underlined.
         *
         * Default: false */
        underline?: boolean;
    }

    interface FreeTextAnnotationStyle extends AnnotationTextStyle {
        /** The background color of the bounding box, a CSS hex color, like `#FFF` or ``AABBCC``. Alpha components are not supported. 
         * 
         * Default: white */
        backgroundColor?: string;

        /** The border color. A CSS hex color, like `#FFF` or ``AABBCC``. Alpha components are not supported.
         * 
         * Default: black */
        borderColor?: string;

        /** The width of the border in points. May be zero. 
         * 
         * Default: 0 */
        borderWidth?: number;

        /** An object setting the padding inside the border of the bounding box; in points. 
         * 
         * Default: no padding */
        padding?: BorderWidths;

        /** The color of the font, a CSS hex color, like `#FFF` or ``AABBCC``. Alpha components are not supported.
         *
         * Default: black */
        fontColor?: string;

        /** Specifies horizontal alignment: left, center or right */
        hPosition?: 'left' | 'center' | 'right';

        /** Specifies vertical alignment: top, center or bottom */
        vPosition?: 'top' | 'center' | 'bottom';
    }
    
    type PointXY = {
        x: number;
        y: number;
    }
    
    type Rect = {
        x: number;
        y: number;
        width: number;
        height: number;
    }
    
    interface pdf {
        /** Returns a boolean indicating whether the pdf file is valid */
        IsValid(): boolean;

        /** Returns the number for pages in the pdf */
        PageCount(): number;

        /** Returns the size of each page in the pdf */
        PageSizes(): PageSize[];

        /** Renders a page of the PDF to an image.

         The scale parameter specifies the resoultion of the image,
         the size of the image will be `scale * size` of the page,
         where the size is the width or height in `pt` units. */
        Render(pageIndex: number, scale: number): image;

        /** Adds an annotation with the specified shape.

         The `centerX` and `centerY` coordinates specify the center of the shape.

         The `size` specifies the radius (or whatever is analogous) for the shape;
         so the shape will take up about `size / 2` pixels around the center.

         The style parameter defines details about the shape to be drawn.

         The origin of the coordinate system is in the top-left corner.
         All dimensions use `pt` units. */
        AddShapeAnnotation(pageIndex: number, centerX: number, centerY: number, size: number, style: ShapeAnnotationStyle): void;

        /** Adds a polygon annotation.

         The `points` parameter must be an array of points for the polygon.
         At least 3 points are required.

         The `style` parameter contains an object which specifies how to draw the polygon.

         The origin of the coordinate system is in the top-left corner.
         All dimensions use `pt` units. */
        AddPolygonAnnotation(pageIndex: number, points: PointXY[], style: PolygonAnnotationStyle): void;

        /** Closes the document, frees the memory used. */
        Close(): void;

        /** Save the PDF to the media store.

         Returns the mediaId of the created file.
         The `filename` parameter specifies the filename used for the media store entry.
         'Document.pdf' is used if it's `null`. */
        Store(filename: string): string;

        /** Transform points from the annotator's coordinate system to a PDF page's coordinate system.
            
         The coordinates of the input point
         1. apply to the rotated page (if the page has any rotation)
         2. are in percentages of the width/height of the page
         3. have an origin on the top-left of the page's cropBox

         The returned coordinates:
         1. apply to the non-rotated page
         2. are in pt units
         3. have an origin at the top-left of the page's mediaBox. */
        AnnotatorToPdfCoordinates(pageIndex: number, points: PointXY[]): PointXY[];

        /** Add a text annotation to the page.

         The `pageIndex` parameter select the page to modify.

         The `text` parameter sets the text that should be written on the PDF. Newlines are accepted, and create
         a new line. Line breaks only occur at space characters; long words may overflow if the width is too
         small.

         The `position` parameter sets the bounding box of the annotation, measured from the top-left of the
         rotated cropbox. All units are points. The size of the bounding box includes the border. You can use the
         `MeasureText` method to determine the proper size for the cropbox.

         The `style` parameter contains details about how to draw the text. */
        AddFreeTextAnnotation(pageIndex: number, text: string, position: Rect, style: FreeTextAnnotationStyle): void;

        /** Add an image as an annotation to the page.

         The `pageIndex` parameter select the page to modify.

         The `image` parameter specifies the image object to use.

         The `position` parameter sets the bounding box of the image, measured from the top-left of the
         rotated cropbox. All units are points. The image will be stretched to fit this area. */
        AddImageAnnotation(pageIndex: number, image: image, position: Rect): void;
    }

    /** Represents data for QR code image generation. */
    class qrcode {
        /** Initializes a new qrcode object. */
        static New(): qrcode;
    }

    interface qrcode {
        /** Generates a QR code and returns the image. */
        Generate(): image;

        /** Sets the data contained in the QR code.

         If the text is too long, Generate() will throw an error. */
        Text: string;
    }

    interface rfsref {
        /** 
         * Creates a new RfsRun object from this RFS. 
         * 
         * The parameters and priority can be set on this object before running.
         */
        New(): rfsrun;
    }

    interface rfsrun {
        /** 
         * Run this RFS.
         * 
         * The RFS will only run if the current script successfully completes.
         */
        Run(): void;

        /** 
         * Set the parameters for the RFS
         */
        SetParams(rvParams: Record<string, any>): void;

        /** Set the priority for the RFS */
        SetPriority(priority: string): void;
    }

    /** Database table. Database tables can be created using the 'using reftab foo' syntax */
    interface table {
        /** Returns the list of rows from the table matching the criteria specified in the filter parameter. */
        Read(filter: Record<string, any>): any[];

        /** Returns the list of rows from the table matching the criteria specified in the filter parameter, mapped to given field list in second parameter.
         * Each returned row is converted to an object. */
        ReadFields(filter: Record<string, any>, fields: any[]): any[];

        /** Updates the row specified by the filter parameter with the values set by the rvmapSet parameter. Error occurs if filter matches multiple rows. */
        Update(filter: Record<string, any>, rvmapSet: Record<string, any>): void;

        /** Updates the rows specified by the filter parameter with the values set by the rvmapSet parameter. */
        UpdateMany(filter: Record<string, any>, rvmapSet: Record<string, any>): void;

        /** Inserts the row specified by the filter parameter to the table.
         If the row already presents, updates it with rvmapSet.
         In the later case filter should match precisely one row in the table. */
        InsertOrUpdate(filter: Record<string, any>, rvmapSet: Record<string, any>): void;

        /** Inserts the specified row the table. Error occurs if the table already contains the row. */
        Insert(row: Record<string, any>): void;

        /** Deletes the specified row from the table. Error occurs if filter matches multiple rows. */
        Delete(filter: Record<string, any>): void;

        /** Deletes the specified row(s) from the table. */
        DeleteMany(filter: Record<string, any>): void;

        /** Locks the specified row(s) until the end of the RFS run. Throws an error if the lock cannot be acquired and returns the locked rows. */
        Lock(filter: Record<string, any>): any[];
        
        /** Locks the specified row(s) in shared mode until the end of the RFS run. Throws an error if the lock cannot be acquired and returns the locked rows. */
        LockShared(filter: Record<string, any>): any[];
    }

    /** Terminates the evaluation with the specified error message. Will revert database transaction, mark processing failed and move message to deadletter queue. */
    function ThrowError(message: string): never;

    /** Adds failed assert and message log message if cond is false. */
    function Assert(cond: boolean, message: string): void;

    /** Suspends the execution for a given time. */
    function Sleep(milliseconds: number): void;

    /** Returns the type of its parameter as a string. */
    function TypeOf(value: any): string;

    /** Logs the parameter, same as the trace statement. */
    function Log(value: any): void;
    
    type PushNotification = {
        id: string;
        title: Partial<Record<"default" | Language, string>>;
        body: Partial<Record<"default" | Language, string>>;
        formToOpen?: Partial<Record<"android" | "ios", string>>;
        formArea?: Partial<Record<"android" | "ios", string>>;
        badge?: number;
    }

    /** Sends push notification */
    function SendNotification(users: string[], notification: PushNotification): void;

    /** Sends trigger sync notification */
    function SendTriggerSync(users: string[]): void;

    /** Returns the string representation of a value (as Log() would print it) */
    function ToString(rv: any): string;

    type SendEmailParam = {
        recipients: string | string[],
        cc?: string | string[],
        bcc?: string | string[],
        subject: string,
        from?: string,
        sender?: string,
        replyTo?: string,
        inReplyTo?: string,
        body: string,
        html?: boolean,
        attachments?: {
            filename?: string,
            reportviewid?: string,
            fileref?: fileref | string
        }[]
    }
    
    /** Smtp interface. Can send emails */
    // TODO: use SendEmailParam type
    class smtp {
        /** Sends an email with the specified parameters. */
        static SendEmail(email: Record<string, any>): void;
    }

    interface String {
        /** Gets the number of characters in the current object. */
        Length(): number;

        /** Gets the character at the given index. The [] operator can also be used for this purpose. */
        GetAt(index: number): string;

        /** Retrieves a substring from this instance. The substring starts at a specified character position and has a specified length. */
        SubString(indexFirst: number, length: number): string;

        /** Reports the zero-based index of the first occurrence of the specified string in this string. */
        IndexOf(st: string): number;

        /** Reports the zero-based index of the last occurrence of the specified string in this string. */
        LastIndexOf(st: string): number;

        /** Returns a copy of this string converted to lowercase. */
        ToLower(): string;

        /** Returns a copy of this string converted to uppercase. */
        ToUpper(): string;

        /** Converts the numeric value to its equivalent string representation. */
        ToString(): string;

        /** Replaces all occurrences of the first parameter with the second. */
        Replace(stOld: string, stNew: string): string;

        /** Splits the string with given separator. Empties are removed. */
        Split(stSep: string): string[];

        /** Splits the string with given separators in a list with empty ommiting option. */
        SplitOnMany(rgRtlistSep: string[], fRemoveEmpties: boolean): string[];

        /** Joins a list of strings given in parameter with this separator string. */
        Join(rgRtlist: string[]): string;

        /** Converts to urlencoded text. */
        UrlEncode(): string;

        /** Trims the given characters on both ends. */
        Trim(stChars: string): string;

        /** Trims the given characters on start. */
        TrimStart(stChars: string): string;

        /** Trims the given characters on end. */
        TrimEnd(stChars: string): string;

        /** Applies Unicode normalization of given kind. */
        Normalize(stKind: string): string;

        /** Calculates the SHA-1 hash of the UTF-8 encoded representation of this string. Does not perform normalization before encoding the string. The result is 40 lowercase hex digits as a string, e.g. 'a2743f812...c3' */
        Sha1(): string;

        /** Removes accents from the string. */
        RemoveAccents(): string;
    }

    /** Distance between two dtl's or dtu's.
     You can create timespan by subtracting dates. Eg: dtlTo - dtlFrom
     NOTE: You may not subtract dtl from dtu and vice versa. */
    class timespan {
        /** Initializes a new TimeSpan to a specified number of days, hours, minutes, seconds, and milliseconds. */
        static New(days: number, hours: number, minutes: number, seconds: number, milliseconds: number): timespan;
    }

    interface timespan {
        /** Subtracts the provided timespan from this timespan. */
        Subtract(timespan: timespan): timespan;

        /** Adds the provided timespan from this timespan. */
        Add(timespan: timespan): timespan;

        /** No docs */
        Days: number;
        /** No docs */
        Hours: number;
        /** No docs */
        Minutes: number;
        /** No docs */
        Seconds: number;
        /** No docs */
        Milliseconds: number;
        /** No docs */
        TotalDays: number;
        /** No docs */
        TotalHours: number;
        /** No docs */
        TotalMinutes: number;
        /** No docs */
        TotalSeconds: number;
        /** No docs */
        TotalMilliseconds: number;
    }

    /** Tracking table. Included automatically under db. */
    interface __tracking_type {
        /** Returns the list of tracking rows matching the criteria specified in the `filter` parameter.
         * Each returned row is converted to an object. */
        Read(filter: Record<string, any>): any[];

        /** Returns the distance of tracking positions in meters. */
        Geodistance(points: any[]): number;
    }

    interface Number {
        /**
         * Returns a value indicating whether the specified number evaluates to a value that is not a number (NaN).
         *
         * @deprecated Use the `isNaN()` global function. See https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/isNaN.
         */
        IsNaN(): boolean;

        /**
         * Returns a value indicating whether the specified number evaluates to negative or positive infinity.
         *
         * @deprecated You probably want the `isFinite()` global function. See https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/isFinite.
         */
        IsInfinity(): boolean;

        /**
         * Returns a value indicating whether the specified number evaluates to negative infinity.
         *
         * @deprecated You probably want the `isFinite()` global function. See https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/isFinite.
         */
        IsNegativeInfinity(): boolean;

        /**
         * Returns a value indicating whether the specified number evaluates to positive infinity.
         *
         * @deprecated You probably want the `isFinite()` global function. See https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/isFinite.
         */
        IsPositiveInfinity(): boolean;

        /**
         * Returns the largest integer less than or equal to the specified decimal number.
         * Returns -2147483648 if the number is NaN or Inf/-Inf.
         *
         * @deprecated Use `Math.floor()`.
         */
        Floor(): number;

        /**
         * Returns the largest integer less than or equal to the specified decimal number.
         * Returns -2147483648 if the number is NaN or Inf/-Inf.
         *
         * @deprecated Use `Math.trunc()`.
         */
        Truncate(): number;

        /** Rounds the value to the nearest integral value. */
        Round(): number;

        /**
         * Returns the smallest integral value that is greater than or equal to the floating-point number.
         * Returns -2147483648 if the number is NaN or Inf/-Inf.
         *
         * @deprecated Use `Math.ceil()`.
         */
        Ceiling(): number;

        /**
         * Converts the numeric value to its equivalent string representation.
         *
         * @deprecated Use the lowercase `toString()`.
         */
        ToString(): string;

        /** Converts the numeric value to its equivalent string representation. */
        ToStringNuf(rvNuf: Nuf): string;

        /**
         * Converts the integer value to its equivalent floating point representation.
         *
         * @deprecated This is a no-op, just use the number.
         */
        ToFloat(): number;
    }

    interface CompanyMessages {
        successfulExport: MultiLangMessage | string
        noInputDataNoExport: MultiLangMessage | string
        successfulActivationPage: MultiLangMessage | string
        activationEmailSubject: MultiLangMessage | string
        activationEmailBody: MultiLangMessage | string
        successfulActivationEmailSubject: MultiLangMessage | string
        successfulActivationEmailBody: MultiLangMessage | string
        passwordRenewalEmailSubject: MultiLangMessage | string
        passwordRenewalEmailBody: MultiLangMessage | string
        praEmailSubject: MultiLangMessage | string
        praEmailBody: MultiLangMessage | string
        passwordTokenSms: MultiLangMessage | string
        downloadSms: MultiLangMessage | string
    }

    interface __db_type {
        tracking: __tracking_type
        desc<T>(coln: T): reftab_filterorderby<T>
    }

    interface __location_type {
        latitude: number
        longitude: number
        altitude: number
        accuracy: number
        dtuAcquired: dtu
    }

    interface __form_base_type {
        readonly info: {
            readonly formn: string;
            readonly platform: string;
            readonly resultId: number;
            
            /** This is null on android */
            readonly dtuSubmit: dtu;
            
            /** This is null on android */
            readonly dtlSubmit: dtl;
            
            readonly user: __user_type;
            readonly location: __location_type;
            readonly autoSubmit: boolean;
        };

        /**
         * @deprecated This is only available for android form results. Use the field on form.info instead, that works across all platforms.
         */
        readonly formn: string;

        /**
         * @deprecated This is only available for android form results. Use the field on form.info instead, that works across all platforms.
         */
        readonly platform: string;

        /**
         * @deprecated This is only available for android form results. Use the field on form.info instead, that works across all platforms.
         */
        readonly resultId: number;

        /**
         * @deprecated This is only available for android form results. Use the field on form.info instead, that works across all platforms.
         */
        readonly dtuSubmit: dtu;

        /**
         * @deprecated This is only available for android form results. Use the field on form.info instead, that works across all platforms.
         */
        readonly dtlSubmit: dtl;

        /**
         * @deprecated This is only available for android form results. Use the field on form.info instead, that works across all platforms.
         */
        readonly user: __user_type;

        /**
         * @deprecated This is only available for android form results. Use the field on form.info instead, that works across all platforms.
         */
        readonly location: __location_type;
    }

    interface __form_base_type {
        readonly info: {
            readonly formn: string;
            readonly platform: string;
            readonly resultId: number;
            readonly dtuSubmit: dtu;
            readonly dtlSubmit: dtl;
            readonly user: __user_type;
            readonly location: __location_type;
            readonly autoSubmit: boolean;
        };

        /**
         * @deprecated This is only available for android form results. Use the field on form.info instead, that works across all platforms.
         */
        readonly formn: string;

        /**
         * @deprecated This is only available for android form results. Use the field on form.info instead, that works across all platforms.
         */
        readonly platform: string;

        /**
         * @deprecated This is only available for android form results. Use the field on form.info instead, that works across all platforms.
         */
        readonly resultId: number;

        /**
         * @deprecated This is only available for android form results. Use the field on form.info instead, that works across all platforms.
         */
        readonly dtuSubmit: dtu;

        /**
         * @deprecated This is only available for android form results. Use the field on form.info instead, that works across all platforms.
         */
        readonly dtlSubmit: dtl;

        /**
         * @deprecated This is only available for android form results. Use the field on form.info instead, that works across all platforms.
         */
        readonly user: __user_type;

        /**
         * @deprecated This is only available for android form results. Use the field on form.info instead, that works across all platforms.
         */
        readonly location: __location_type;
    }

    class __form_type implements __form_base_type {
        [key: string]: any;
        
        readonly info: __form_base_type["info"];

        /**
         * @deprecated This is only available for android form results. Use the field on form.info instead, that works across all platforms.
         */
        readonly formn: string;

        /**
         * @deprecated This is only available for android form results. Use the field on form.info instead, that works across all platforms.
         */
        readonly platform: string;

        /**
         * @deprecated This is only available for android form results. Use the field on form.info instead, that works across all platforms.
         */
        readonly resultId: number;

        /**
         * @deprecated This is only available for android form results. Use the field on form.info instead, that works across all platforms.
         */
        readonly dtuSubmit: dtu;

        /**
         * @deprecated This is only available for android form results. Use the field on form.info instead, that works across all platforms.
         */
        readonly dtlSubmit: dtl;

        /**
         * @deprecated This is only available for android form results. Use the field on form.info instead, that works across all platforms.
         */
        readonly user: __user_type;

        /**
         * @deprecated This is only available for android form results. Use the field on form.info instead, that works across all platforms.
         */
        readonly location: __location_type;
    }

    const form: __form_type;

    const params: any | TaskResult

    const dacs: any;

    type __DacsOutArray<T> = Array<T> & {
        AddNew(): T
        Add(p: T): void
    }

    type __DacsOutContentOnlyArray<T> = Array<T> & {
        Add(p: T): void
    }

    interface __report_input_type {
        readonly Name: string;
        readonly ReportviewId: string;
        readonly AttachmentName: string;
        readonly DtuT0: dtu;
        readonly DtuArchive: dtu;
        readonly ResultIdList: number[] | null;
        readonly Params: any;
    }

    const report: __report_input_type;

    /**
     * Information about the backoffice and the solution running this RFS.
     * Not defined on clients.
     */
    const systemInfo: {
        /**
         * The mobilengine version running the script.
         * It will contain a version number and the git revision, such as `55.0.54.1c74a78`
         */
        systemVersion: string;

        package: {
            readonly name: string | null;
            readonly displayName: string | null;
            readonly version: string | null;
        }

        /**
         * A readonly list of the integraion endpoints defined in the company.
         */
        ieps: Array<{
            readonly name: string;
            readonly type: IepType;
            readonly key: string;

            /**
             * The out URL for outbound ieps, and the WDX url (`https://s56.outdoor.mobilengine.com/Services/Wdx/Wdx.svc`) for inbound/rdtbin ieps.
             */
            readonly url: string;

            /**
             * The dacs names that are handled by this iep.
             * Empty for rdtbin ieps.
             */
            readonly dacsNames: string[];
        }>

        /**
         * The URL of the current backoffice instance.
         * 
         * The same as the PublishUrl deployment config setting, contains a URL like `https://s56.outdoor.mobilengine.com/`.
         */
        url: string;
    };

    const programInfo: {
        /**
         * The engine that the current RFS is using.
         */
        readonly engine: "rfs" | "js";

        /**
         * The name of the currently running RFS.
         */
        readonly name: string;

        /**
         * The name of the form/dacs/report that triggered this RFS.
         */
        readonly trigger: string;

        /**
         * The type of solution item/event that triggered this RFS.
         */
        readonly triggerType: "Form" | "Dacs" | "Endsync" | "Saf" | "Schedule" | "Report" | "FailedReport" | "None";

        /**
         * The platform that's running the current script.
         */
        readonly platform: "server" | "ios" | "android";
    }

    /**
     * Info about the current company.
     *
     * Available on clients and the server.
     */
    const company: {
        readonly id: number
        readonly name: string
    };

    interface __user_type {
        readonly id: number
        readonly companyId: number
        readonly name: string
    }

    const endsync: {
        readonly event: Record<string, any>
        readonly user: __user_type
    };

    interface __report_start_type {
        Params: any
        T0: dtu
        AllowParallel: boolean | null

        /**
         * Filters for reftabs referenced in the report.
         *
         * Only rows matching these filters will be included in the report's input database.
         */
        filters: any

        SetPriority(priority: TaskPriority): void

        Run(): void
    }

    interface __report_ref {
        New(): __report_start_type
    }

    interface __report_ref_filtered<T> {
        New(): T
    }

    interface __message_factory {
        New(): __message;
    }

    interface __message {
        [key: string]: any;
        
        Send(): void;
    }

    interface __formref_type {
        /**
         * The webform URL for this form.
         *
         * `undefined` for non-web forms.
         */
        webformUrl: string | undefined;

        /**
         * Only available for android forms, `undefined` for other form types.
         */
        Pop(usern: string, params: Record<string, any>): void;
    }

    /**
     * Control tracking from client-side RFS.
     *
     * Only available on android, `undefined` on other platforms.
     */
    const tracking: {
        IsOn(): boolean | null;
        TurnOn(): void;
        TurnOff(): void;
        TurnToDefault(): void;
    };

    const runtime = '<<runtime>>';

    const string = '<<string>>';

    function GetShortStack(jsStack: string): Array<{
        readonly file: string;
        readonly line: number;
        readonly column: number;
    }>;

    type HttpMethod = "GET" | "POST" | "PUT" | "HEAD" | "DELETE" | "PATCH" | "OPTIONS" | "CONNECT" | "TRACE";

    type HttpHeaders = { [key: string]: string | null | undefined };

    interface HttpError {
        /**
         * Contains the error message.
         *
         * Only use this for debugging, the exact contents may change at a later time.
         */
        readonly error: string;

        /**
         * Set to true if the request has failed with a timeout.
         */
        readonly isTimeout: boolean;
    }

    interface HttpResponse {
        /**
         * The HTTP status code of the response
         */
        readonly status: number;

        /**
         * The response headers.
         *
         * All header names are lowercased.
         * If a header occurs more than once, the values are concatenated with commas in an undefined order.
         * If an error occurs, the headers are empty.
         */
        readonly headers: HttpHeaders;

        /**
         * Downloads the response body into memory, as an ArrayBuffer.
         */
        arrayBuffer(): ArrayBuffer;
        
        /**
         * Save the response body to the media store as a file.
         *
         * The `timeout` option specifies the maximum time to wait for the store operation to complete, in milliseconds.
         * Only positive values are accepted.
         * If omitted, the operation won't time out.
         *
         * Returns a fileref for the stored file.
         */
        store(fileName: string): fileref;
    }

    interface HttpTextResponse extends HttpResponse {
        /**
         * The response body as a string.
         *
         * Contains null if the response had no body.
         */
        readonly text: string | null;
    }

    class HttpRequest {
        /**
         * The HTTP method.
         *
         * GET by default.
         */
        method: HttpMethod;

        /**
         * The HTTP headers to send with the request.
         *
         * No extra headers are sent by default.
         */
        headers: HttpHeaders;

        /** The request body. */
        body: string | ArrayBufferLike | fileref | null;

        /** The URL to send the request to. */
        url: string;

        /**
         * The timeout for the HTTP request in milliseconds.
         *
         * Only positive values are accepted.
         * The request won't be aborted if the RFS timeout expires before the response is received.
         */
        msTimeout: number;

        /**
         * Send the request and reads the response as a string.
         *
         * The request is sent synchronously, so the script execution is stopped until the response is received.
         */
        getTextResponse: () => HttpTextResponse | HttpError;

        /**
         * Send the request and reads the response headers, without reading the response body.
         *
         * The request is sent synchronously, so the script execution is stopped until the response is received.
         */
        getResponse: () => HttpResponse | HttpError;
    }

    /**
     * Represents a file that can be downloaded with a public download link.
     */
    interface DownloadItem {
        /**
         * The file that this download contains. May contain a reportviewId too.
         */
        fileref?: string | fileref

        /**
         * The filename to use when downloading. If unspecified, the file's original name or the report's attachmentName will be used.
         */
        name?: string
    }

    /**
     * Create a link that allows the files to be downloaded without logging in.
     *
     * @param downloads The files to download.
     * @param validitySeconds The validity of the download in seconds.
     * @param maxDownloads How many times can the link be used to download all the files. Counts the number of bytes
     *  started to download, and the download is prohibited if the maximum is exceeded.
     * @param zipName The archive name, for multi-file downloads. Ignored for single-file downloads.
     * @returns The download URL as a string.
     */
    function CreateDownloadLink(downloads: DownloadItem[], validitySeconds: number | 'forever', maxDownloads: number | 'unlimited', zipName?: string): string;

    /** One of the supported languages. */
    type Language = "en" | "hu" | "pl" | "de" | "tr" | "nl" | "cs" | "ro" | "sk"

    /** A TZ identifier from the timezone database. */
    type TimeZone = string

    class Company {
        /** The company ID. */
        readonly id: number

        /**
         * The company name.
         *
         * Setting it to an invalid value will throw an exception. */
        name: string

        /**
         * The company TZ identifier.
         *
         * It's only allowed to change the time zone of a new company. */
        timeZone: TimeZone

        /**
         * The default language for the company messages.
         *
         * Setting it to an invalid value will throw an exception. */
        language: Language

        /** The dashboard IDs in the company's BI configuration. */
        readonly dashboardIds: string[]

        /** The company in which the current script is running in. */
        static readonly current: Company

        /**
         * Read all non-deleted and non-suspended companies.
         *
         * Also includes the current company. */
        static readActive(): Company[]

        /**
         * Save the changes made to the company.
         *
         * Creates the company if it doesn't exist yet, and updates it if it already exists. */
        save(): void

        /**
         * Read the company settings.
         *
         * Reading the settings for a company that hasn't been saved yet will throw an exception. */
        readSettings(): CompanySettings

        readMessages(): CompanyMessages

        /**
         * Read the client settings in the company.
         *
         * Reading the settings for a company that hasn't been saved yet will throw an exception. */
        readClientSettings(): ClientSettings

        /**
         * Read the integration endpoints in the company.
         *
         * Reading the ieps for a company that hasn't been saved yet will throw an exception. */
        readIeps(): Iep[]

        /**
         * Start creating a new integration endpoint in the company.
         *
         * Calling this on a company that hasn't been saved yet will throw an exception.
         *
         * @returns The new iep. Call `save()` on the iep to create it.
         */
        createIep(kind: "Wdi"): InIep

        /**
         * Start creating a new integration endpoint in the company.
         *
         * Calling this on a company that hasn't been saved yet will throw an exception.
         *
         * @returns The new iep. Call `save()` on the iep to create it.
         */
        createIep(kind: "Wdo"): OutIep

        /**
         * Start creating a new integration endpoint in the company.
         *
         * Calling this on a company that hasn't been saved yet will throw an exception.
         *
         * @returns The new iep. Call `save()` on the iep to create it.
         */
        createIep(kind: "Rdtbin"): BinaryIep

        /**
         * Read all non-deleted users in the company.
         *
         * Calling this on a company that hasn't been saved yet will throw an exception.
         */
        readUsers(): User[]

        /**
         * Start creating a user in the company.
         *
         * Calling this on a company that hasn't been saved yet will throw an exception.
         *
         * @returns: A new user. Call `save()` on the user to create it.
         */
        createUser(): User

        /**
         * Get the currently applied package in the company.
         *
         * @returns The currently applied package or null if there is none.
         */
        readCurrentPackage(): Package | null

        /**
         * Apply a package in a company.
         *
         * The company must not be the current company.
         * You don't need to save the company after calling this.
         */
        applyPackage(pkg: Package): void

        /**
         * Upload refdata in a company.
         *
         * @param mediaId The mediaId of the file containing the refdata. Xlsx and Sqlite formats are supported.
         */
        uploadRefdata(mediaId: string): void

        /**
         * Creates a new RFS run in a company.
         *
         * @param rfsn The name of the RFS run, it must be a scheduled RFS.
         * @returns The new RFS run, start it with the `run` method.
         */
        newRfsRun(rfsn: string): RfsRun
    }

    type ExportFormat = 'CSV' | 'HTML' | 'XLSX'

    interface CompanySettings {
        allowParallelRfsRuns: boolean
        apnCertificateIssuer: string | null
        apnCertificateSerial: string | null
        deleteOldFilesAfterDays: number | null
        deleteOldLogsAfterDays: number | null
        deleteOldPhotosAfterDays: number | null
        deleteOldReportsAfterDays: number | null
        deleteOldResultsAfterDays: number | null
        deleteOldTrackingAfterDays: number | null
        displayHistoryOnWebforms: boolean
        enableMapDisplay: boolean
        enableMfaForNewUsers: boolean
        enablePushNotification: boolean
        exportFormat: ExportFormat
        includeTrackingDataWithExport: boolean
        mfaAppName: string
        mfaAppUrlAndroid: string
        mfaAppUrlIos: string
        newMobileTokenExpirationDays: number
        passwordResetRequiresApproval: boolean
        rememberDeviceValiditySeconds: number | null
        requiredAndroidClientPackageName: string
        rfsLockWaitTimeoutSeconds: number
        rfsTimeoutSeconds: number
        sendApprovalEmail: boolean
        sendApprovalEmailTo: string
        webformBodyBackgroundCss: string
        webformHeaderBackgroundCss: string
        webformHeaderTextColorCss: string
        showWebformsHeader: boolean

        /**
         * Save the changes made to the settings.
         *
         * If invalid settings are found, an error is thrown. */
        save(): void
    }

    class MultiLangMessage {
        readonly defaultLanguage: Language

        readonly en: string | null
        readonly hu: string | null
        readonly pl: string | null
        readonly de: string | null
        readonly tr: string | null
        readonly nl: string | null
        readonly cs: string | null
        readonly ro: string | null
        readonly sk: string | null

        /**
         * Create a new MultiLangMessage with the specified default language.
         *
         * @nosideeffects
         */
        withDefault(language: Language): MultiLangMessage

        /**
         * Create a new MultiLangMessage with a new message for the specified language.
         *
         * @nosideeffects
         */
        with(language: Language, messageds: string | null): MultiLangMessage
    }

    interface CompanyMessages {

        /** Save the changes made to the messages. */
        save(): void
    }

    interface ClientSettings {
        formLocationUpdateIntervalSeconds: number
        formLocationValiditySeconds: number
        formLocationDesiredAccuracyMeters: number
        secureTimestampNeeded: boolean
        autoSyncIntervalSeconds: number | "never"
        oldResultLifeTimeSeconds: number
        syncRetryTimeoutSeconds: number
        syncRetryFrequencySeconds: number
        syncLevel2RetryTimeoutMinutes: number
        syncLevel2RetryFrequencyMinutes: number
        requireOnlineLoginSeconds: number | "never" | "always"
        rfsTimeoutSeconds: number
        waitingForRfsPollingInterval: number | "never"
        lockWhenIdleSeconds: number | "never" | "always"
        requirePasswordAfterLogout: "required" | "notRequired" | "noLogout"
        wipeDataAfterLogout: "optionalWipe" | "wipeIfNoUnsent" | "noWipe" | "always"
        downloadCacheMaxAgeSeconds: number
        downloadCacheMaxSizeMegabytes: number
        onlineQueryCacheMaxAgeSeconds: number
        onlineQueryCacheMaxSizeMegabytes: number
        trackingEnabled: boolean
        trackingIntervalSeconds: number
        trackingDesiredAccuracyMeters: number
        trackingMinimumDistanceMeters: number
        trackingUploadIntervalSeconds: number
        trackingNotificationTitle: string
        trackingNotificationMessage: string
        filerefDownloadAbovePriority: number
        filerefDownloadInBackgroundAbovePriority: number
        showHistory: boolean

        /** Save the changes made to the settings.
         *
         * If invalid settings are found, an error is thrown. */
        save(): void
    }

    type IepType = "Wdi" | "Wdo" | "Rdtbin"

    type Iep = InIep | OutIep | BinaryIep

    interface BaseIep {
        name: string
        key: string
        readonly type: IepType

        /**
         * Save the changes made to the iep.
         *
         * Creates the Iep if it's a new one, or updates the existing Iep */
        save(): void
    }

    type TaskPriority = "lower" | "low" | "medium" | "high"

    interface InIep extends BaseIep {
        type: "Wdi"
        rfsPriority: TaskPriority
        allowRdtDacs: boolean
        readonly url: string
    }

    interface OutIep extends BaseIep {
        type: "Wdo"
        url: string

        /**
         * Retry time interval.
         *
         * When null, the default interval from the server config is used.
         */
        retryIntervalSeconds: number | null

        /**
         * Retry time limit.
         *
         * When null, the default interval from the server config is used.
         */
        retryLimitSeconds: number | null
    }

    interface BinaryIep extends BaseIep {
        type: "Rdtbin"
        readonly url: string
    }

    enum MobilePlatforms {
        None = 0,
        Android = 8,
        Ios = 16
    }

    type BackofficeRole = "viewer" | "editor" | "companyadmin" | "superadmin" | "dev"

    interface User {
        readonly id: number
        name: string
        idpIssuer: "##microsoft##" | string | null
        email: string | null
        friendlyName: string
        extraData: string | null
        phoneNumber: string | null
        hardwareIdValidation: boolean
        mobilePlatforms: MobilePlatforms
        backofficeRole: BackofficeRole | null
        webformsAccess: boolean
        biAccess: boolean
        mfaEnabled: boolean

        /**
         * Set a new password for the user.
         *
         * The password must meet the password complexity requirements, otherwise an error is thrown.
         * You need to save the user with `save()` to apply the password change.
         */
        setPassword(password: string): void

        /**
         * Save the changes made to the user.
         *
         * Creates the user if it doesn't exist yet, and updates it if it already exists.
         * Saving a deleted user will throw an error. 
         * Does not send an activation email or an installation SMS, call those manually if you want to. */
        save(): void

        /**
         * Deletes the user.
         *
         * You must not save the user after calling this function.
         */
        delete(): void

        /**
         * Assign the specified forms to the user.
         *
         * The user must be created, or else an error is thrown.
         *
         * @param forms The forms to assign.
         *  It may contain forms that are alredy assigned, no error is thrown.
         *  Currently existing assignments that are not in this list will be removed.
         */
        assignForms(forms: Form[]): void

        /**
         * Returns the list of forms currently assigned to the user.
         */
        readAssignedForms(): Form[]

        /**
         * Assign the specified dashboards to the user.
         *
         * The user must be created, or else an error is thrown.
         *
         * @param dashboardIds The names of the dashboards to assign.
         *  It may contain dashboards that are alredy assigned, no error is thrown.
         *  Currently existing assignments that are not in this list will be removed.
         */
        assignDashboards(dashboardIds: string[]): void

        /**
         * Returns the list of dashboard IDs currently assigned to the user.
         */
        readAssignedDashboards(): string[]

        /**
         * Send an activation mail to this user.
         *
         * The message will be sent at the end of the RFS run, unless the user is deleted.
         * Multiple calls to this function will result in only one mail being sent.
         * The user must be saved before calling this function, otherwise an error is thrown.
         */
        sendActivationEmail(): void

        /**
         * Send an installation SMS to this user.
         *
         * The message will be sent at the end of the RFS run, unless the user is deleted.
         * Multiple calls to this function will result in only one message being sent.
         * The user must be saved before calling this function, otherwise an error is thrown.
         */
        sendInstallSms(): void
    }

    interface PackageInfo {
        readonly name: string
        readonly displayName: string
        readonly version: string
    }

    interface Form {
        readonly name: string
        readonly description: string
    }

    class Package {
        private constructor();

        readonly id: number

        readonly info: PackageInfo | null

        /** The forms in the package. */
        readonly forms: Form[]

        /**
         * Returns all packages that can be applied in companies.
         */
        static readUsable(): Package[]
    }

    interface RfsRun {
        /** Set the priority of the RFS task run. */
        SetPriority(priority: TaskPriority): void

        /** Set the parameters of the RFS task. */
        SetParams(params: any): void

        /** Schedule the RFS to run when this one is complete. */
        Run(): void
    }

    /**
     * Send an SMS text message to the specified phone number.
     *
     * The message is only sent if the RFS finishes successfully.
     * An error is thrown if the number or text is null.
     * The phone number is not validated, using an invalid phone number will result in a failed SMS task.
     *
     * @param phoneNumber The phone number. Must not be null.
     * @param text The text message to send. Must not be null. The length of the message is not validated - too long
     * messages may cause a failed task.
     */
    function SendSms(phoneNumber: string, text: string): void;

    interface Task {
        readonly type: TaskType
    }

    type TaskType = "XktConversion" | "PdfRender" | "SharepointFileExchange";

    type PdfRenderOutputFormat = "jpg" | "png"

    /**
     * A background task that converts an *.ifc BIM file to an .xkt file,
     * that can be used in the BIM viewer control.
     */
    class XktConversion implements Task {
        readonly type = "XktConversion"

        /** The mediaId or fileref of the file to convert. */
        readonly input: string | fileref

        /**
         * Create a new XktConversion task.
         *
         * @param input The mediaId or fileref of the file to convert.
         */
        constructor(input: string | fileref)
    }

    /**
     * A background task that renders a page of a PDF to an image.
     */
    class PdfRender implements Task {
        readonly type = "PdfRender"

        /** The mediaId or fileref of the PDF file to render. */
        readonly input: string | fileref

        /** The zero-based index of the page to render. */
        readonly pageIndex: number;

        /** The scale to use - a scale of N means 1pt in the PDF will be Npx in the image. */
        readonly scale: number;

        /** The image format of the output. */
        readonly outputFormat: "jpg" | "png";

        /**
         * Create a new PdfRender task.
         *
         * @param input The mediaId or fileref of the PDF file to render.
         * @param pageIndex The zero-based index of the page to render.
         * @param scale The scale to use - a scale of N means 1pt in the PDF will be Npx in the image.
         * @param outputFormat The image format of the output.
         */
        constructor(input: string | fileref, pageIndex: number, scale: number, outputFormat: PdfRenderOutputFormat);
    }

    /**
     * Start a background task.
     *
     * The task is only started if this script finishes successfully.
     *
     * @param task The task to run.
     * @param resultHandler A scheduled RFS that will be run when the task completes.
     * @param priority The priority of the task, 'low' by default. Also used when enqueueing the resultHandler RFS.
     */
    function StartTask(task: Task, resultHandler: rfsref, priority?: TaskPriority): void

    interface TaskResult {
        readonly type: TaskType
    }

    interface XktConversionResult extends TaskResult {
        readonly inputMediaId: string
        readonly outputMediaId: string | null
        readonly success: boolean
        readonly buildings: XktConversionBuilding[] | null
        readonly ifcMetadata: {
            readonly id: string | null
            readonly projectId: string | null
            readonly createdAt: string | null
            readonly schema: string | null
            readonly creatingApplication: string | null
        }
    }

    interface PdfRenderResult extends TaskResult {
        readonly inputMediaId: string
        readonly outputMediaId: string | null
        readonly success: boolean
        readonly pageIndex: number
        readonly scale: number
        readonly outputFormat: PdfRenderOutputFormat
    }

    interface XktConversionBuilding {
        id: string,
        name: string,
        storeys: XktConversionStorey[]
    }

    interface XktConversionStorey {
        id: string,
        name: string
    }

    interface __rtab_filter<Type> {
        equal?: Type
        notEqual?: Type
        greaterThan?: Type
        lessThan?: Type
        greaterOrEqual?: Type
        lessOrEqual?: Type
        within?: Type[]
        notIn?: Type[]
    }

    type PickNullable<T> = {
        [P in keyof T as null extends T[P] ? P : never]: T[P]
    }

    type PickNotNullable<T> = {
        [P in keyof T as null extends T[P] ? never : P]: T[P]
    }
    type OptionalNullable<T> = {
        [K in keyof PickNullable<T>]?: T[K]
    } & {
        [K in keyof PickNotNullable<T>]: T[K]
    }

    interface typed_table<TypeRow extends object, TypeFilter extends object> {
        /** Returns the list of rows from the table matching the criteria specified in the filter parameter.
         * Each returned row is converted to an object. */
        Read(filter: TypeFilter): Array<TypeRow>;

        /** Returns the list of rows from the table matching the criteria specified in the filter parameter, mapped to given field list in second parameter.
         * Each returned row is converted to an object. */
        ReadFields(filter: TypeFilter, fields: Array<keyof TypeRow>): Array<Pick<TypeRow, keyof TypeRow>>;

        /** Updates the row specified by the filter parameter with the values set by the rvmapSet parameter. Error occurs if filter matches multiple rows. */
        Update(filter: TypeFilter, rvmapSet: Partial<TypeRow>): void;

        /** Updates the rows specified by the filter parameter with the values set by the rvmapSet parameter. */
        UpdateMany(filter: TypeFilter, rvmapSet: Partial<TypeRow>): void;

        /** Inserts the row specified by the filter parameter to the table.
         If the row already presents, updates it with rvmapSet.
         In the later case filter should match precisely one row in the table. */
        InsertOrUpdate(filter: TypeFilter, rvmapSet: Partial<TypeRow>): void;

        /** Inserts the specified row the table. Error occurs if the table already contains the row. */
        Insert(row: OptionalNullable<TypeRow>): void;
		
        /** Deletes the specified row from the table. Error occurs if filter matches multiple rows. */
        Delete(filter: TypeFilter): void;

        /** Deletes the specified row(s) from the table. */
        DeleteMany(filter: TypeFilter): void;

        /** Locks the specified row(s) until the end of the RFS run. Throws an error if the lock cannot be acquired and returns the locked rows. */
        Lock(filter: TypeFilter): Array<TypeRow>;

        /** Locks the specified row(s) in shared mode until the end of the RFS run. Throws an error if the lock cannot be acquired and returns the locked rows. */
        LockShared(filter: TypeFilter): Array<TypeRow>;
    }

    interface Array<T> {
        /** Initializes a new list object based this list. */
        Clone(): Array<T>;

        /** Adds an object to the end of the list. */
        Add(item: T): void;

        /** Gets the number of items in the list. */
        Count(): number;

        /** Retrieves the item in the list in the specified position. The [] operator can also be used for this purpose. */
        GetAt(index: number): T;

        /** Sets the item in the list in the specified position. The [] operator can also be used for this purpose. */
        SetAt(index: number, item: T): void;

        /** Removes and returns the item at the specified index. */
        RemoveAt(index: number): T;

        /** Returns the single element of the list. An error occurs if the list is empy or contains more elements. */
        Single(): T;

        /** Returns the single element of the list or null if the list is empty. An error occurs if the list contains more elements. */
        SingleOrDefault(): T | null;

        /** Returns the contents of the list and the other list in a new list. */
        // TODO: use T[]
        Concat(other: any[]): any[];
    }

    interface __typed_message_factory<T> {
        New(): T;
    }

    interface SafeHtml {
        value: any;

        print(): pdf;
    }

    type HtmlTemplateParam = string | SafeHtml | SafeHtml[]

    function html(parts: TemplateStringsArray, ...params: HtmlTemplateParam[]): SafeHtml
    
    interface reftab_filterorderby<coltype> {
        readonly column: coltype;
        readonly direction: "asc" | "desc";
    }

    interface ISharepoint {
        /**
         * Connects to a Sharepoint site.
         *
         * @param clientId The id of the application registered in the Azure Portal.
         * @param certificate The certificate that authenticates the application.
         * The contents of the string must be the base64 encoded bytes of the certificate PFX file.
         * The public key of the certificate must be uploaded to the App Registration in the Azure Portal. 
         * @param password The password for the certificate.
         * @param tenantId The tenant ID (identifies the company, the owner of the sharepoint site), a GUID.
         */
        connect(clientId: string, certificate: string, password: string, tenantId: string): SharepointConnection;
    }

    const Sharepoint: ISharepoint;

    interface SharepointConnection {
        /**
         * Returns the list of drives in the Sharepoint site that are accesssible.
         */
        getDrives(siteId: string): Drive[];
    }

    interface Drive {
        /** The ID of the Sharepoint drive, usually a non-guid string starting with b!  */
        readonly id: string;

        /** The name of the Sharepoint drive, such as "Documents" or "Shared Documents". */
        readonly name: string;

        /** Returns an item by its item ID or null if it's not found. */
        getItem(itemId: string): DriveItem | null;

        /** Returns the root folder of the Sharepoint drive. */
        getRoot(): DriveItem;
    }

    /** A file or folder in a Sharepoint drive. */
    interface DriveItem {
        /** The item ID in the Sharepoint drive. */
        readonly id: string;

        /** The name of the file or folder. */
        readonly name: string;

        /** The size of the file in bytes, or the total size of the folder in bytes. */
        readonly size: number;

        /** The number of children in the folder, or 0 if this is a file. */
        readonly childCount: int;

        /** The item ID of the parent folder, or null if this is the root folder. */
        readonly parentId: string | null;

        /** True if this item is a folder, false if it's a file. */
        readonly isFolder: boolean;

        /**
         * A hash of the file contents, null for folders.
         * If the hashes of two files are different, the file contentes are different.
         */
        readonly quickXorHash: string | null;

        /**
         * Sets a new name for the file or folder.
         * The `name` property will be updated if this call is successful.
         */
        rename(newName: string): void;

        /**
         * Moves the file or folder to a new parent folder.
         * If the file already exists in the new parent folder, the operation fails.
         * Copying a file can be a slow operation.
         *
         * @param newParent the item ID or the SharePointDriveItem of the new parent folder.
         * @returns The newly created DriveItem in the new parent folder.
         */
        copy(newParent: DriveItem): DriveItem;

        /**
         * Moves the file or folder to a new parent folder.
         * Moving the item changes its parentId property, and may change its id property.
         * If the file already exists in the new parent folder, the operation fails.d
         *
         * @param newParent the item ID or the SharePointDriveItem of the new parent folder.
         */
        move(newParent: DriveItem): void;

        /**
         * Removes the file or folder from the Sharepoint drive.
         */
        delete(): void;

        /**
         * Returns the children of this folder.
         * Throws an error if this drive item is a file.
         */
        getChildren(): DriveItem[];

        /**
         * Downloads the contents of the file.
         */
        download(): ArrayBuffer;

        /**
         * Downloads the contents of the file, and stores it in the media store.
         */
        downloadAndStore(): fileref;

        /**
         * Uploads a file to this folder.
         * This drive item must be a folder, otherwise an error is thrown.
         * If the file already exists in the new parent folder, the operation fails.
         *
         * @param data The file contents to upload, as an ArrayBuffer.
         * @param name The name of the file to upload. If not specified, the name of the file will be used.
         */
        upload(data: ArrayBufferLike, name: string): DriveItem;

        /**
         * Uploads a file to this folder.
         * This drive item must be a folder, otherwise an error is thrown.
         * If the file already exists in the new parent folder, the operation fails.
         *
         * @param fileref The fileref to upload.
         * @param name The name of the file to upload. If not specified, the name of the fileref will be used.
         */
        uploadFromStore(fileref: fileref, name?: string): DriveItem;

        /**
         * Creates a new folder in this folder.
         *
         * @param name The name of the new folder.
         */
        createFolder(name: string): DriveItem;
    }

    /**
     * Describes a background file upload from the media store to Sharepoint.
     */
    interface SharepointUpload {
        /** The fileref of the file to upload. */
        fileref: fileref;

        /** The item ID of the parent folder to upload the file to. */
        parentId: string;

        /** The name of the file to upload. If not specified, the name of the fileref will be used. */
        name?: string;

        /** What to do if a file with the same name already exists in the target folder.
         * Default is "fail".
         * Replace overwrites or creates a new version if versioning is enabled for the site.
         * Rename adds a number suffix to the filename, similarly to how windows does it. */
        conflictBehavior?: "fail" | "replace" | "rename";

        /** Optional metadata that you can read back in the result. */
        data?: string;
    }

    /**
     * Describes a background file dowload from Sharepoint to the media store.
     */
    interface SharepointDownload {
        /** The item ID of the file to download. */
        itemId: string;

        /** The name of the stored file. If not specified, the name of the sharepoint file will be used. */
        name?: string;

        /** Optional metadata that you can read back in the result. */
        data?: string;
    }

    /**
     * A background task that uploads/downloads files to/from a sharepoint drive.
     * After configuring the task, start it with StartTask().
     */
    class SharepointFileExchangeTask implements Task {
        readonly type = "SharepointFileExchange"

        readonly tenantId: string;
        readonly siteId: string;
        readonly driveId: string;

        /** The list of files to upload to the Sharepoint drive, with their parent folder references. */
        uploads: [SharepointUpload];

        /** The list of item IDs to download from sharepoint to the media store. */
        downloads: [SharepointDownload];

        constructor(clientId: string, certificate: string, password: string, 
                    tenantId: string, siteId: string, driveId: string);
    }

    /**
     * The result of a single file upload to Sharepoint.
     * The itemId property will be the ID of the newly created file in Sharepoint, or null if the upload failed.
     * The details property will be null if the upload succeeded, or will contain an error message if it failed.
     * Other fields contain the same data as the input parameters of the upload.
     */
    interface SharepointUploadResult extends TaskResult {
        readonly mediaId: string;
        readonly parentId: string;
        readonly name: string;
        readonly conflictBehavior: "fail" | "replace" | "rename";
        readonly success: boolean;
        readonly details: string | null;
        readonly itemId: string | null;
        readonly data: string | null;
    }

    /**
     * The result of a single file download from Sharepoint.
     * The mediaId property will be the ID of the newly created fileref in the media store, or null if the download failed.
     * The details property will be null if the download succeeded, or will contain an error message if it failed.
     * Other fields contain the same data as the input parameters of the download.
     */
    interface SharepointDownloadResult {
        readonly itemId: string;
        readonly name: string;
        readonly success: string;
        readonly details: string | null;
        readonly mediaId: string | null;
        readonly data: string | null;
    }

    /**
     * The result of a background upload/download to/from Sharepoint.
     * This will be in the params global variable of the RFS that you specified as the resultHandler in StartTask().
     * The result of each individual upload/download is in the uploads and downloads arrays.
     */
    interface SharepointFileExchangeTaskResult extends TaskResult {
        readonly tenantId: string;
        readonly siteId: string;
        readonly driveId: string;
        
        /** The list of files to upload to the Sharepoint drive, with their parent folder references. */
        uploads: [SharepointUploadResult];

        /** The list of item IDs to download from sharepoint to the media store. */
        downloads: [SharepointDownloadResult];
    }
    
    /** 
     * The TextEncoder class from the Encoding API. 
     * Currently only supports UTF-8 encoding
     * 
     * @see https://developer.mozilla.org/en-US/docs/Web/API/TextEncoder
     */
    // @ts-ignore: these aren't duplicated, the DOM api is not available in the RFS environment
    class TextEncoder {
        encode(input: string): Uint8Array;
    }

    /**
     * The TextDecoder class from the Encoding API.
     * Currently only supports UTF-8 encoding
     * 
     * @see https://developer.mozilla.org/en-US/docs/Web/API/TextDecoder
     */
    // @ts-ignore: these aren't duplicated, the DOM api is not available in the RFS environment
    class TextDecoder {
        decode(input: ArrayBufferLike): string;
    }

    class ZipExtractor {
        /**
         * Creates a new ZipExtractor instance.
         *
         * @param file The zip file to decode, as a fileref or a mediaId.
         */
        constructor(file: fileref | string);

        /**
         * Returns the list of file names in the zip.
         *
         * Directories are not listed.
         * The order of the entries is not specified.
         */
        entries(): string[];

        /**
         * Extracts a file in the zip and returns its contents.
         *
         * @param fileName The file in the zip to extract.
         * @returns The contents of the extracted file.
         */
        extract(fileName: string): ArrayBuffer;

        /**
         * Extracts a file in the zip and stores it in the media store.
         *
         * @param fileName The file in the zip to extract.
         * @param destinationFileName The name of the stored file. If not specified, the name of the file in the zip will be used.
         * @returns The mediaId of the stored file.
         */
        extractToStore(fileName: string, destinationFileName?: string): string;
    }

    class ZipEncoder {
        /**
         * Creates a new entry in the zip file.
         *
         * @param fileName The name the zip entry, use / characters to denote directories.
         * @param content The contents of the zip entry as ArrayBufferLike or a fileref.
         */
        add(fileName: string, content: ArrayBufferLike | fileref): void;

        /**
         * Stores the created zip file in the media store.
         *
         * You can't add any more entries after calling this, create a new ZipEncoder instead.
         *
         * @param fileName The name of the stored file in the media store.
         * @returns The mediaId of the stored zip file.
         */
        store(fileName: string): string;
    }
}

// ---- solution dependent code starts here ---

declare global {
	interface __db_type {
		"alarms": table
		"felhasznalo": table
		"hv_answer_temp": table
		"hv_answers": table
		"hv_export": table
		"hv_export_archive": table
		"hv_missing": table
		"hv_next_form_temp": table
		"hv_questions": table
		"hv_scale_descriptions": table
		"hv_status": table
		"hv_system": table
		"hv_user": table
		"kerdoiv_kuldes_napszak": table
		"problemakor": table
		"szerep": table
		"ti_faradtsag_felhasznalo": table
		"ti_faradtsag_kerdesek": table
		"ti_faradtsag_random_seged": table
		"ti_faradtsag_random_seged_arch": table
		"ti_faradtsag_skala": table
		"ti_faradtsag_valaszok": table
		"ti_naptar": table
		"ti_nyelv": table
		"uzem": table
		"uzenet": table
	}
	const db: __db_type;
}
declare global {
	interface __reports_type {
		"Daily Status Report": __report_ref
	}
	const reports: __reports_type;
}
declare global {
	interface __rfs_type {
		"hv_dashboard_client": rfsref
		"hv_dashboard_server": rfsref
		"hv_questionaire_client": rfsref
		"hv_questionaire_server": rfsref
		"hv_sleep1": rfsref
		"hv_sleep2": rfsref
		"ku_fel_muveletek_web": rfsref
		"ti_s_faradtsag_randomizalo": rfsref
	}
	const rfs: __rfs_type;
}
declare global {
	interface __events_type {
	}
	const events: __events_type;
}
declare global {
	interface __messages_type {
	}
	const messages: __messages_type;
}
declare global {
	interface __forms_type {
		"Questionaire": __formref_type
		"hv_dashboard": __formref_type
		"hv_sleep1": __formref_type
		"hv_sleep2": __formref_type
		"ku_fel_beallitasok_web": __formref_type
		"ku_fel_muveletek_web": __formref_type
		"ti_faradtsag": __formref_type
	}
	const forms: __forms_type;
}
declare global {
/** column type for reference table alarms */
	type reftab_columns_alarms = 'user'|'alarm_id'|'alarm_start'|'alarm_finish'|'alarm_interval_min'|'notification_title'|'notification_text'|'notification_enabled'
/** row type for reference table alarms */
	interface reftab_row_alarms {
/** column user: Text primary key, not null, single user agent */
		"user": string
/** column alarm_id: Integer primary key, not null */
		"alarm_id": number
/** column alarm_start: Date not null */
		"alarm_start": dtdb
/** column alarm_finish: Date not null */
		"alarm_finish": dtdb
/** column alarm_interval_min: Integer not null */
		"alarm_interval_min": number
/** column notification_title: Text not null */
		"notification_title": string
/** column notification_text: Text not null */
		"notification_text": string
/** column notification_enabled: Text not null */
		"notification_enabled": string
	}
/** filter type for reference table alarms */
	interface reftab_filter_alarms {
		"user"?: string | Array<string> | null | __rtab_filter<string>
		"alarm_id"?: number | Array<number> | null | __rtab_filter<number>
		"alarm_start"?: dtdb | Array<dtdb> | null | __rtab_filter<dtdb>
		"alarm_finish"?: dtdb | Array<dtdb> | null | __rtab_filter<dtdb>
		"alarm_interval_min"?: number | Array<number> | null | __rtab_filter<number>
		"notification_title"?: string | Array<string> | null | __rtab_filter<string>
		"notification_text"?: string | Array<string> | null | __rtab_filter<string>
		"notification_enabled"?: string | Array<string> | null | __rtab_filter<string>
		 _limit?: number
		 _offset?: number
		 _orderBy?: Array<reftab_columns_alarms | reftab_filterorderby<reftab_columns_alarms>>
	}
}
declare global {
/** column type for reference table felhasznalo */
	type reftab_columns_felhasznalo = 'id'|'felhasznalo_nev'|'email'|'fk_role_id'|'fk_uzem_id'|'aktiv_inaktiv'
/** row type for reference table felhasznalo */
	interface reftab_row_felhasznalo {
/** column id: Integer not null */
		"id": number
/** column felhasznalo_nev: Text  */
		"felhasznalo_nev": string | null
/** column email: Text  */
		"email": string | null
/** column fk_role_id: Integer not null */
		"fk_role_id": number
/** column fk_uzem_id: Integer  */
		"fk_uzem_id": number | null
/** column aktiv_inaktiv: Integer  */
		"aktiv_inaktiv": number | null
	}
/** filter type for reference table felhasznalo */
	interface reftab_filter_felhasznalo {
		"id"?: number | Array<number> | null | __rtab_filter<number>
		"felhasznalo_nev"?: string | null | Array<string | null> | null | __rtab_filter<string | null>
		"email"?: string | null | Array<string | null> | null | __rtab_filter<string | null>
		"fk_role_id"?: number | Array<number> | null | __rtab_filter<number>
		"fk_uzem_id"?: number | null | Array<number | null> | null | __rtab_filter<number | null>
		"aktiv_inaktiv"?: number | null | Array<number | null> | null | __rtab_filter<number | null>
		 _limit?: number
		 _offset?: number
		 _orderBy?: Array<reftab_columns_felhasznalo | reftab_filterorderby<reftab_columns_felhasznalo>>
	}
}
declare global {
/** column type for reference table hv_answer_temp */
	type reftab_columns_hv_answer_temp = 'guid'|'usr'|'subject_id'|'question_id'|'answer'|'other'|'is_checked'|'timestamp'
/** row type for reference table hv_answer_temp */
	interface reftab_row_hv_answer_temp {
/** column guid: Text primary key, not null */
		"guid": string
/** column usr: Text primary key, not null, single user agent */
		"usr": string
/** column subject_id: Text not null */
		"subject_id": string
/** column question_id: Integer not null */
		"question_id": number
/** column answer: Text  */
		"answer": string | null
/** column other: Text  */
		"other": string | null
/** column is_checked: Integer  */
		"is_checked": number | null
/** column timestamp: Text  */
		"timestamp": string | null
	}
/** filter type for reference table hv_answer_temp */
	interface reftab_filter_hv_answer_temp {
		"guid"?: string | Array<string> | null | __rtab_filter<string>
		"usr"?: string | Array<string> | null | __rtab_filter<string>
		"subject_id"?: string | Array<string> | null | __rtab_filter<string>
		"question_id"?: number | Array<number> | null | __rtab_filter<number>
		"answer"?: string | null | Array<string | null> | null | __rtab_filter<string | null>
		"other"?: string | null | Array<string | null> | null | __rtab_filter<string | null>
		"is_checked"?: number | null | Array<number | null> | null | __rtab_filter<number | null>
		"timestamp"?: string | null | Array<string | null> | null | __rtab_filter<string | null>
		 _limit?: number
		 _offset?: number
		 _orderBy?: Array<reftab_columns_hv_answer_temp | reftab_filterorderby<reftab_columns_hv_answer_temp>>
	}
}
declare global {
/** column type for reference table hv_answers */
	type reftab_columns_hv_answers = 'id'|'content_id'|'answer_key'|'answer'|'is_comment'|'comment_label'
/** row type for reference table hv_answers */
	interface reftab_row_hv_answers {
/** column id: Integer primary key, not null */
		"id": number
/** column content_id: Integer not null */
		"content_id": number
/** column answer_key: Integer not null */
		"answer_key": number
/** column answer: Text not null */
		"answer": string
/** column is_comment: Integer not null */
		"is_comment": number
/** column comment_label: Text  */
		"comment_label": string | null
	}
/** filter type for reference table hv_answers */
	interface reftab_filter_hv_answers {
		"id"?: number | Array<number> | null | __rtab_filter<number>
		"content_id"?: number | Array<number> | null | __rtab_filter<number>
		"answer_key"?: number | Array<number> | null | __rtab_filter<number>
		"answer"?: string | Array<string> | null | __rtab_filter<string>
		"is_comment"?: number | Array<number> | null | __rtab_filter<number>
		"comment_label"?: string | null | Array<string | null> | null | __rtab_filter<string | null>
		 _limit?: number
		 _offset?: number
		 _orderBy?: Array<reftab_columns_hv_answers | reftab_filterorderby<reftab_columns_hv_answers>>
	}
}
declare global {
/** column type for reference table hv_export */
	type reftab_columns_hv_export = 'guid'|'subject_id'|'question_id'|'answer'|'other'|'is_checked'|'timestamp'
/** row type for reference table hv_export */
	interface reftab_row_hv_export {
/** column guid: Text primary key, not null */
		"guid": string
/** column subject_id: Text not null */
		"subject_id": string
/** column question_id: Integer not null */
		"question_id": number
/** column answer: Text  */
		"answer": string | null
/** column other: Text  */
		"other": string | null
/** column is_checked: Integer  */
		"is_checked": number | null
/** column timestamp: Text  */
		"timestamp": string | null
	}
/** filter type for reference table hv_export */
	interface reftab_filter_hv_export {
		"guid"?: string | Array<string> | null | __rtab_filter<string>
		"subject_id"?: string | Array<string> | null | __rtab_filter<string>
		"question_id"?: number | Array<number> | null | __rtab_filter<number>
		"answer"?: string | null | Array<string | null> | null | __rtab_filter<string | null>
		"other"?: string | null | Array<string | null> | null | __rtab_filter<string | null>
		"is_checked"?: number | null | Array<number | null> | null | __rtab_filter<number | null>
		"timestamp"?: string | null | Array<string | null> | null | __rtab_filter<string | null>
		 _limit?: number
		 _offset?: number
		 _orderBy?: Array<reftab_columns_hv_export | reftab_filterorderby<reftab_columns_hv_export>>
	}
}
declare global {
/** column type for reference table hv_export_archive */
	type reftab_columns_hv_export_archive = 'guid'|'subject_id'|'question_id'|'answer'|'other'|'is_checked'|'timestamp'
/** row type for reference table hv_export_archive */
	interface reftab_row_hv_export_archive {
/** column guid: Text primary key, not null */
		"guid": string
/** column subject_id: Text not null */
		"subject_id": string
/** column question_id: Integer not null */
		"question_id": number
/** column answer: Text  */
		"answer": string | null
/** column other: Text  */
		"other": string | null
/** column is_checked: Integer  */
		"is_checked": number | null
/** column timestamp: Text  */
		"timestamp": string | null
	}
/** filter type for reference table hv_export_archive */
	interface reftab_filter_hv_export_archive {
		"guid"?: string | Array<string> | null | __rtab_filter<string>
		"subject_id"?: string | Array<string> | null | __rtab_filter<string>
		"question_id"?: number | Array<number> | null | __rtab_filter<number>
		"answer"?: string | null | Array<string | null> | null | __rtab_filter<string | null>
		"other"?: string | null | Array<string | null> | null | __rtab_filter<string | null>
		"is_checked"?: number | null | Array<number | null> | null | __rtab_filter<number | null>
		"timestamp"?: string | null | Array<string | null> | null | __rtab_filter<string | null>
		 _limit?: number
		 _offset?: number
		 _orderBy?: Array<reftab_columns_hv_export_archive | reftab_filterorderby<reftab_columns_hv_export_archive>>
	}
}
declare global {
/** column type for reference table hv_missing */
	type reftab_columns_hv_missing = 'guid'|'subject_id'|'alarm_start'|'alarm_finish'
/** row type for reference table hv_missing */
	interface reftab_row_hv_missing {
/** column guid: Text primary key, not null */
		"guid": string
/** column subject_id: Text not null */
		"subject_id": string
/** column alarm_start: Date not null */
		"alarm_start": dtdb
/** column alarm_finish: Date not null */
		"alarm_finish": dtdb
	}
/** filter type for reference table hv_missing */
	interface reftab_filter_hv_missing {
		"guid"?: string | Array<string> | null | __rtab_filter<string>
		"subject_id"?: string | Array<string> | null | __rtab_filter<string>
		"alarm_start"?: dtdb | Array<dtdb> | null | __rtab_filter<dtdb>
		"alarm_finish"?: dtdb | Array<dtdb> | null | __rtab_filter<dtdb>
		 _limit?: number
		 _offset?: number
		 _orderBy?: Array<reftab_columns_hv_missing | reftab_filterorderby<reftab_columns_hv_missing>>
	}
}
declare global {
/** column type for reference table hv_next_form_temp */
	type reftab_columns_hv_next_form_temp = 'usr'|'question_id'
/** row type for reference table hv_next_form_temp */
	interface reftab_row_hv_next_form_temp {
/** column usr: Text primary key, not null */
		"usr": string
/** column question_id: Integer not null */
		"question_id": number
	}
/** filter type for reference table hv_next_form_temp */
	interface reftab_filter_hv_next_form_temp {
		"usr"?: string | Array<string> | null | __rtab_filter<string>
		"question_id"?: number | Array<number> | null | __rtab_filter<number>
		 _limit?: number
		 _offset?: number
		 _orderBy?: Array<reftab_columns_hv_next_form_temp | reftab_filterorderby<reftab_columns_hv_next_form_temp>>
	}
}
declare global {
/** column type for reference table hv_questions */
	type reftab_columns_hv_questions = 'type'|'category_id'|'category_sequence'|'category'|'question_id'|'question_sequence'|'period_info'|'question'|'answer_content_id'|'control_type'|'scale_description_content_id'|'scale_description_column_amount'
/** row type for reference table hv_questions */
	interface reftab_row_hv_questions {
/** column type: Text not null */
		"type": string
/** column category_id: Integer not null */
		"category_id": number
/** column category_sequence: Integer not null */
		"category_sequence": number
/** column category: Text not null */
		"category": string
/** column question_id: Integer primary key, not null */
		"question_id": number
/** column question_sequence: Integer not null */
		"question_sequence": number
/** column period_info: Text  */
		"period_info": string | null
/** column question: Text not null */
		"question": string
/** column answer_content_id: Integer  */
		"answer_content_id": number | null
/** column control_type: Text not null */
		"control_type": string
/** column scale_description_content_id: Integer  */
		"scale_description_content_id": number | null
/** column scale_description_column_amount: Integer  */
		"scale_description_column_amount": number | null
	}
/** filter type for reference table hv_questions */
	interface reftab_filter_hv_questions {
		"type"?: string | Array<string> | null | __rtab_filter<string>
		"category_id"?: number | Array<number> | null | __rtab_filter<number>
		"category_sequence"?: number | Array<number> | null | __rtab_filter<number>
		"category"?: string | Array<string> | null | __rtab_filter<string>
		"question_id"?: number | Array<number> | null | __rtab_filter<number>
		"question_sequence"?: number | Array<number> | null | __rtab_filter<number>
		"period_info"?: string | null | Array<string | null> | null | __rtab_filter<string | null>
		"question"?: string | Array<string> | null | __rtab_filter<string>
		"answer_content_id"?: number | null | Array<number | null> | null | __rtab_filter<number | null>
		"control_type"?: string | Array<string> | null | __rtab_filter<string>
		"scale_description_content_id"?: number | null | Array<number | null> | null | __rtab_filter<number | null>
		"scale_description_column_amount"?: number | null | Array<number | null> | null | __rtab_filter<number | null>
		 _limit?: number
		 _offset?: number
		 _orderBy?: Array<reftab_columns_hv_questions | reftab_filterorderby<reftab_columns_hv_questions>>
	}
}
declare global {
/** column type for reference table hv_scale_descriptions */
	type reftab_columns_hv_scale_descriptions = 'id'|'content_id'|'description'
/** row type for reference table hv_scale_descriptions */
	interface reftab_row_hv_scale_descriptions {
/** column id: Integer primary key, not null */
		"id": number
/** column content_id: Integer not null */
		"content_id": number
/** column description: Text not null */
		"description": string
	}
/** filter type for reference table hv_scale_descriptions */
	interface reftab_filter_hv_scale_descriptions {
		"id"?: number | Array<number> | null | __rtab_filter<number>
		"content_id"?: number | Array<number> | null | __rtab_filter<number>
		"description"?: string | Array<string> | null | __rtab_filter<string>
		 _limit?: number
		 _offset?: number
		 _orderBy?: Array<reftab_columns_hv_scale_descriptions | reftab_filterorderby<reftab_columns_hv_scale_descriptions>>
	}
}
declare global {
/** column type for reference table hv_status */
	type reftab_columns_hv_status = 'status_id'|'status'
/** row type for reference table hv_status */
	interface reftab_row_hv_status {
/** column status_id: Integer primary key, not null */
		"status_id": number
/** column status: Text not null */
		"status": string
	}
/** filter type for reference table hv_status */
	interface reftab_filter_hv_status {
		"status_id"?: number | Array<number> | null | __rtab_filter<number>
		"status"?: string | Array<string> | null | __rtab_filter<string>
		 _limit?: number
		 _offset?: number
		 _orderBy?: Array<reftab_columns_hv_status | reftab_filterorderby<reftab_columns_hv_status>>
	}
}
declare global {
/** column type for reference table hv_system */
	type reftab_columns_hv_system = 'name'|'value'
/** row type for reference table hv_system */
	interface reftab_row_hv_system {
/** column name: Text primary key, not null */
		"name": string
/** column value: Text not null */
		"value": string
	}
/** filter type for reference table hv_system */
	interface reftab_filter_hv_system {
		"name"?: string | Array<string> | null | __rtab_filter<string>
		"value"?: string | Array<string> | null | __rtab_filter<string>
		 _limit?: number
		 _offset?: number
		 _orderBy?: Array<reftab_columns_hv_system | reftab_filterorderby<reftab_columns_hv_system>>
	}
}
declare global {
/** column type for reference table hv_user */
	type reftab_columns_hv_user = 'usr'|'subject_id'|'period_finish'|'status_id'
/** row type for reference table hv_user */
	interface reftab_row_hv_user {
/** column usr: Text not null */
		"usr": string
/** column subject_id: Text primary key, not null */
		"subject_id": string
/** column period_finish: Date  */
		"period_finish": dtdb | null
/** column status_id: Integer not null */
		"status_id": number
	}
/** filter type for reference table hv_user */
	interface reftab_filter_hv_user {
		"usr"?: string | Array<string> | null | __rtab_filter<string>
		"subject_id"?: string | Array<string> | null | __rtab_filter<string>
		"period_finish"?: dtdb | null | Array<dtdb | null> | null | __rtab_filter<dtdb | null>
		"status_id"?: number | Array<number> | null | __rtab_filter<number>
		 _limit?: number
		 _offset?: number
		 _orderBy?: Array<reftab_columns_hv_user | reftab_filterorderby<reftab_columns_hv_user>>
	}
}
declare global {
/** column type for reference table kerdoiv_kuldes_napszak */
	type reftab_columns_kerdoiv_kuldes_napszak = 'id'|'napszak'
/** row type for reference table kerdoiv_kuldes_napszak */
	interface reftab_row_kerdoiv_kuldes_napszak {
/** column id: Integer primary key, not null */
		"id": number
/** column napszak: Text not null */
		"napszak": string
	}
/** filter type for reference table kerdoiv_kuldes_napszak */
	interface reftab_filter_kerdoiv_kuldes_napszak {
		"id"?: number | Array<number> | null | __rtab_filter<number>
		"napszak"?: string | Array<string> | null | __rtab_filter<string>
		 _limit?: number
		 _offset?: number
		 _orderBy?: Array<reftab_columns_kerdoiv_kuldes_napszak | reftab_filterorderby<reftab_columns_kerdoiv_kuldes_napszak>>
	}
}
declare global {
/** column type for reference table problemakor */
	type reftab_columns_problemakor = 'id'|'problemakor'|'szint'
/** row type for reference table problemakor */
	interface reftab_row_problemakor {
/** column id: Integer primary key, not null */
		"id": number
/** column problemakor: Text  */
		"problemakor": string | null
/** column szint: Integer  */
		"szint": number | null
	}
/** filter type for reference table problemakor */
	interface reftab_filter_problemakor {
		"id"?: number | Array<number> | null | __rtab_filter<number>
		"problemakor"?: string | null | Array<string | null> | null | __rtab_filter<string | null>
		"szint"?: number | null | Array<number | null> | null | __rtab_filter<number | null>
		 _limit?: number
		 _offset?: number
		 _orderBy?: Array<reftab_columns_problemakor | reftab_filterorderby<reftab_columns_problemakor>>
	}
}
declare global {
/** column type for reference table szerep */
	type reftab_columns_szerep = 'id'|'szerep'
/** row type for reference table szerep */
	interface reftab_row_szerep {
/** column id: Integer primary key, not null */
		"id": number
/** column szerep: Text not null */
		"szerep": string
	}
/** filter type for reference table szerep */
	interface reftab_filter_szerep {
		"id"?: number | Array<number> | null | __rtab_filter<number>
		"szerep"?: string | Array<string> | null | __rtab_filter<string>
		 _limit?: number
		 _offset?: number
		 _orderBy?: Array<reftab_columns_szerep | reftab_filterorderby<reftab_columns_szerep>>
	}
}
declare global {
/** column type for reference table ti_faradtsag_felhasznalo */
	type reftab_columns_ti_faradtsag_felhasznalo = 'user'|'sap_usr'
/** row type for reference table ti_faradtsag_felhasznalo */
	interface reftab_row_ti_faradtsag_felhasznalo {
/** column user: Text primary key, not null */
		"user": string
/** column sap_usr: Text primary key, not null */
		"sap_usr": string
	}
/** filter type for reference table ti_faradtsag_felhasznalo */
	interface reftab_filter_ti_faradtsag_felhasznalo {
		"user"?: string | Array<string> | null | __rtab_filter<string>
		"sap_usr"?: string | Array<string> | null | __rtab_filter<string>
		 _limit?: number
		 _offset?: number
		 _orderBy?: Array<reftab_columns_ti_faradtsag_felhasznalo | reftab_filterorderby<reftab_columns_ti_faradtsag_felhasznalo>>
	}
}
declare global {
/** column type for reference table ti_faradtsag_kerdesek */
	type reftab_columns_ti_faradtsag_kerdesek = 'id'|'kerdes_id'|'kerdes'|'tipuson_beluli_id'|'tipus'|'nyelv'|'het_napja'|'nap_megnevezes'
/** row type for reference table ti_faradtsag_kerdesek */
	interface reftab_row_ti_faradtsag_kerdesek {
/** column id: Text primary key, not null */
		"id": string
/** column kerdes_id: Integer not null */
		"kerdes_id": number
/** column kerdes: Text not null */
		"kerdes": string
/** column tipuson_beluli_id: Text not null */
		"tipuson_beluli_id": string
/** column tipus: Text not null */
		"tipus": string
/** column nyelv: Text not null */
		"nyelv": string
/** column het_napja: Integer not null */
		"het_napja": number
/** column nap_megnevezes: Text not null */
		"nap_megnevezes": string
	}
/** filter type for reference table ti_faradtsag_kerdesek */
	interface reftab_filter_ti_faradtsag_kerdesek {
		"id"?: string | Array<string> | null | __rtab_filter<string>
		"kerdes_id"?: number | Array<number> | null | __rtab_filter<number>
		"kerdes"?: string | Array<string> | null | __rtab_filter<string>
		"tipuson_beluli_id"?: string | Array<string> | null | __rtab_filter<string>
		"tipus"?: string | Array<string> | null | __rtab_filter<string>
		"nyelv"?: string | Array<string> | null | __rtab_filter<string>
		"het_napja"?: number | Array<number> | null | __rtab_filter<number>
		"nap_megnevezes"?: string | Array<string> | null | __rtab_filter<string>
		 _limit?: number
		 _offset?: number
		 _orderBy?: Array<reftab_columns_ti_faradtsag_kerdesek | reftab_filterorderby<reftab_columns_ti_faradtsag_kerdesek>>
	}
}
declare global {
/** column type for reference table ti_faradtsag_random_seged */
	type reftab_columns_ti_faradtsag_random_seged = 'id'|'usr'|'melyik_nap'|'fo_tipus'|'elso_kerdes'|'masodik_kerdes'
/** row type for reference table ti_faradtsag_random_seged */
	interface reftab_row_ti_faradtsag_random_seged {
/** column id: Text primary key, not null */
		"id": string
/** column usr: Text not null */
		"usr": string
/** column melyik_nap: Date not null */
		"melyik_nap": dtdb
/** column fo_tipus: Integer not null */
		"fo_tipus": number
/** column elso_kerdes: Integer not null */
		"elso_kerdes": number
/** column masodik_kerdes: Integer not null */
		"masodik_kerdes": number
	}
/** filter type for reference table ti_faradtsag_random_seged */
	interface reftab_filter_ti_faradtsag_random_seged {
		"id"?: string | Array<string> | null | __rtab_filter<string>
		"usr"?: string | Array<string> | null | __rtab_filter<string>
		"melyik_nap"?: dtdb | Array<dtdb> | null | __rtab_filter<dtdb>
		"fo_tipus"?: number | Array<number> | null | __rtab_filter<number>
		"elso_kerdes"?: number | Array<number> | null | __rtab_filter<number>
		"masodik_kerdes"?: number | Array<number> | null | __rtab_filter<number>
		 _limit?: number
		 _offset?: number
		 _orderBy?: Array<reftab_columns_ti_faradtsag_random_seged | reftab_filterorderby<reftab_columns_ti_faradtsag_random_seged>>
	}
}
declare global {
/** column type for reference table ti_faradtsag_random_seged_arch */
	type reftab_columns_ti_faradtsag_random_seged_arch = 'guid'|'id'|'usr'|'melyik_nap'|'fo_tipus'|'elso_kerdes'|'masodik_kerdes'
/** row type for reference table ti_faradtsag_random_seged_arch */
	interface reftab_row_ti_faradtsag_random_seged_arch {
/** column guid: Text primary key, not null */
		"guid": string
/** column id: Text not null */
		"id": string
/** column usr: Text not null */
		"usr": string
/** column melyik_nap: Date not null */
		"melyik_nap": dtdb
/** column fo_tipus: Integer not null */
		"fo_tipus": number
/** column elso_kerdes: Integer not null */
		"elso_kerdes": number
/** column masodik_kerdes: Integer not null */
		"masodik_kerdes": number
	}
/** filter type for reference table ti_faradtsag_random_seged_arch */
	interface reftab_filter_ti_faradtsag_random_seged_arch {
		"guid"?: string | Array<string> | null | __rtab_filter<string>
		"id"?: string | Array<string> | null | __rtab_filter<string>
		"usr"?: string | Array<string> | null | __rtab_filter<string>
		"melyik_nap"?: dtdb | Array<dtdb> | null | __rtab_filter<dtdb>
		"fo_tipus"?: number | Array<number> | null | __rtab_filter<number>
		"elso_kerdes"?: number | Array<number> | null | __rtab_filter<number>
		"masodik_kerdes"?: number | Array<number> | null | __rtab_filter<number>
		 _limit?: number
		 _offset?: number
		 _orderBy?: Array<reftab_columns_ti_faradtsag_random_seged_arch | reftab_filterorderby<reftab_columns_ti_faradtsag_random_seged_arch>>
	}
}
declare global {
/** column type for reference table ti_faradtsag_skala */
	type reftab_columns_ti_faradtsag_skala = 'ertek'
/** row type for reference table ti_faradtsag_skala */
	interface reftab_row_ti_faradtsag_skala {
/** column ertek: Integer primary key, not null */
		"ertek": number
	}
/** filter type for reference table ti_faradtsag_skala */
	interface reftab_filter_ti_faradtsag_skala {
		"ertek"?: number | Array<number> | null | __rtab_filter<number>
		 _limit?: number
		 _offset?: number
		 _orderBy?: Array<reftab_columns_ti_faradtsag_skala | reftab_filterorderby<reftab_columns_ti_faradtsag_skala>>
	}
}
declare global {
/** column type for reference table ti_faradtsag_valaszok */
	type reftab_columns_ti_faradtsag_valaszok = 'id'|'kerdoiv_id'|'kerdes_id'|'kerdes_tipus'|'valasz'|'user'|'created'|'kitoltes_kezdete'|'kitoltes_vege'|'gps_lat'|'gps_long'
/** row type for reference table ti_faradtsag_valaszok */
	interface reftab_row_ti_faradtsag_valaszok {
/** column id: Text primary key, not null */
		"id": string
/** column kerdoiv_id: Text not null */
		"kerdoiv_id": string
/** column kerdes_id: Text  */
		"kerdes_id": string | null
/** column kerdes_tipus: Text  */
		"kerdes_tipus": string | null
/** column valasz: Text  */
		"valasz": string | null
/** column user: Text  */
		"user": string | null
/** column created: Date not null */
		"created": dtdb
/** column kitoltes_kezdete: Date not null */
		"kitoltes_kezdete": dtdb
/** column kitoltes_vege: Date not null */
		"kitoltes_vege": dtdb
/** column gps_lat: Float  */
		"gps_lat": number | null
/** column gps_long: Float  */
		"gps_long": number | null
	}
/** filter type for reference table ti_faradtsag_valaszok */
	interface reftab_filter_ti_faradtsag_valaszok {
		"id"?: string | Array<string> | null | __rtab_filter<string>
		"kerdoiv_id"?: string | Array<string> | null | __rtab_filter<string>
		"kerdes_id"?: string | null | Array<string | null> | null | __rtab_filter<string | null>
		"kerdes_tipus"?: string | null | Array<string | null> | null | __rtab_filter<string | null>
		"valasz"?: string | null | Array<string | null> | null | __rtab_filter<string | null>
		"user"?: string | null | Array<string | null> | null | __rtab_filter<string | null>
		"created"?: dtdb | Array<dtdb> | null | __rtab_filter<dtdb>
		"kitoltes_kezdete"?: dtdb | Array<dtdb> | null | __rtab_filter<dtdb>
		"kitoltes_vege"?: dtdb | Array<dtdb> | null | __rtab_filter<dtdb>
		"gps_lat"?: number | null | Array<number | null> | null | __rtab_filter<number | null>
		"gps_long"?: number | null | Array<number | null> | null | __rtab_filter<number | null>
		 _limit?: number
		 _offset?: number
		 _orderBy?: Array<reftab_columns_ti_faradtsag_valaszok | reftab_filterorderby<reftab_columns_ti_faradtsag_valaszok>>
	}
}
declare global {
/** column type for reference table ti_naptar */
	type reftab_columns_ti_naptar = 'datum'|'het_sorszam'|'het_napja'|'nap_megnevezes'
/** row type for reference table ti_naptar */
	interface reftab_row_ti_naptar {
/** column datum: Date primary key, not null */
		"datum": dtdb
/** column het_sorszam: Integer indexed, not null */
		"het_sorszam": number
/** column het_napja: Text indexed, not null */
		"het_napja": string
/** column nap_megnevezes: Text indexed, not null */
		"nap_megnevezes": string
	}
/** filter type for reference table ti_naptar */
	interface reftab_filter_ti_naptar {
		"datum"?: dtdb | Array<dtdb> | null | __rtab_filter<dtdb>
		"het_sorszam"?: number | Array<number> | null | __rtab_filter<number>
		"het_napja"?: string | Array<string> | null | __rtab_filter<string>
		"nap_megnevezes"?: string | Array<string> | null | __rtab_filter<string>
		 _limit?: number
		 _offset?: number
		 _orderBy?: Array<reftab_columns_ti_naptar | reftab_filterorderby<reftab_columns_ti_naptar>>
	}
}
declare global {
/** column type for reference table ti_nyelv */
	type reftab_columns_ti_nyelv = 'id'|'nyelv'|'object_id'|'megjelenites'
/** row type for reference table ti_nyelv */
	interface reftab_row_ti_nyelv {
/** column id: Text primary key, not null */
		"id": string
/** column nyelv: Text primary key, not null */
		"nyelv": string
/** column object_id: Text primary key, not null */
		"object_id": string
/** column megjelenites: Text not null */
		"megjelenites": string
	}
/** filter type for reference table ti_nyelv */
	interface reftab_filter_ti_nyelv {
		"id"?: string | Array<string> | null | __rtab_filter<string>
		"nyelv"?: string | Array<string> | null | __rtab_filter<string>
		"object_id"?: string | Array<string> | null | __rtab_filter<string>
		"megjelenites"?: string | Array<string> | null | __rtab_filter<string>
		 _limit?: number
		 _offset?: number
		 _orderBy?: Array<reftab_columns_ti_nyelv | reftab_filterorderby<reftab_columns_ti_nyelv>>
	}
}
declare global {
/** column type for reference table uzem */
	type reftab_columns_uzem = 'id'|'telepules'|'uzem_neve'|'kerdoiv_kuldes_napszak'|'koordinator_id'|'aktiv_inaktiv_teljes_uzemen'
/** row type for reference table uzem */
	interface reftab_row_uzem {
/** column id: Integer primary key, not null */
		"id": number
/** column telepules: Text not null */
		"telepules": string
/** column uzem_neve: Text  */
		"uzem_neve": string | null
/** column kerdoiv_kuldes_napszak: Integer  */
		"kerdoiv_kuldes_napszak": number | null
/** column koordinator_id: Integer  */
		"koordinator_id": number | null
/** column aktiv_inaktiv_teljes_uzemen: Integer  */
		"aktiv_inaktiv_teljes_uzemen": number | null
	}
/** filter type for reference table uzem */
	interface reftab_filter_uzem {
		"id"?: number | Array<number> | null | __rtab_filter<number>
		"telepules"?: string | Array<string> | null | __rtab_filter<string>
		"uzem_neve"?: string | null | Array<string | null> | null | __rtab_filter<string | null>
		"kerdoiv_kuldes_napszak"?: number | null | Array<number | null> | null | __rtab_filter<number | null>
		"koordinator_id"?: number | null | Array<number | null> | null | __rtab_filter<number | null>
		"aktiv_inaktiv_teljes_uzemen"?: number | null | Array<number | null> | null | __rtab_filter<number | null>
		 _limit?: number
		 _offset?: number
		 _orderBy?: Array<reftab_columns_uzem | reftab_filterorderby<reftab_columns_uzem>>
	}
}
declare global {
/** column type for reference table uzenet */
	type reftab_columns_uzenet = 'id'|'sender_id'|'from'|'to'|'targy'|'prioritas_bool'|'kuldes_datum'
/** row type for reference table uzenet */
	interface reftab_row_uzenet {
/** column id: Integer primary key, not null */
		"id": number
/** column sender_id: Integer not null */
		"sender_id": number
/** column from: Text not null */
		"from": string
/** column to: Text not null */
		"to": string
/** column targy: Text not null */
		"targy": string
/** column prioritas_bool: Integer not null */
		"prioritas_bool": number
/** column kuldes_datum: Integer not null */
		"kuldes_datum": number
	}
/** filter type for reference table uzenet */
	interface reftab_filter_uzenet {
		"id"?: number | Array<number> | null | __rtab_filter<number>
		"sender_id"?: number | Array<number> | null | __rtab_filter<number>
		"from"?: string | Array<string> | null | __rtab_filter<string>
		"to"?: string | Array<string> | null | __rtab_filter<string>
		"targy"?: string | Array<string> | null | __rtab_filter<string>
		"prioritas_bool"?: number | Array<number> | null | __rtab_filter<number>
		"kuldes_datum"?: number | Array<number> | null | __rtab_filter<number>
		 _limit?: number
		 _offset?: number
		 _orderBy?: Array<reftab_columns_uzenet | reftab_filterorderby<reftab_columns_uzenet>>
	}
}
declare global {
    interface form_ku_fel_muveletek_web extends __form_base_type {
        "sgmUzemiVagyEgyeni": {
            "selectedKey": number
            "selectedText": string
            "selectedValue": {
                "key": number
                "value": string
            }
        }
        "dpHatarIdo": {
            "date": dtl
        }
        "targy": {
            "text": string
        }
        "szoveg": {
            "text": string
        }
        "tblTovabbiCimzettek": {
            "rows": Array<{
                "taCimzett": {
                    "text": string
                }
            }>
        }
        "isProduction": boolean
        "submissionTitle": string
        "submitButton": any
    }
}
declare global {
    interface form_ku_fel_beallitasok_web extends __form_base_type {
        "ddUzemNeve": {
            "selectedKey": number
            "selectedText": string
            "selectedValue": {
                "key": number
                "value": string
            }
        }
        "dKerdoivIdozitese": {
            "selectedKey": number
            "selectedText": string
            "selectedValue": {
                "key": number
                "value": string
            }
        }
        "cptAktivalasTeljesUzemenBelul": {
            "tblAktivalas": {
                "rows": Array<{
                    "inActivalasUzemre": boolean
                    "activalasUzemre": boolean
                    "visszaEredetiErtekeket": boolean
                }>
            }
        }
        "taNevKereses": {
            "text": string
        }
        "tblFelhasznalo": {
            "visszaEredetiErtekeket": boolean
            "inActivalasUzemre": boolean
            "activalasUzemre": boolean
            "rows": Array<{
                "sgbtnAktivalasEgyeni": {
                    "selectedKey": number
                    "selectedText": string
                    "selectedValue": {
                        "key": number
                        "value": string
                    }
                }
            }>
        }
        "isProduction": boolean
        "tblUzem": Array<{
            "id": number
            "telepules": string
            "uzem_neve": string
            "kerdoiv_kuldes_napszak": number
            "aktiv_inaktiv_teljes_uzemen": number
        }>
        "tbFelhasznalok": Array<{
            "id": number
            "felhasznalo_nev": string
            "fk_role_id": number
            "fk_uzem_id": number
            "aktiv_inaktiv": number
        }>
        "valNev": string
        "valasztottUzemId": number
        "isTeljesUzemreAktiv": number
        "submissionTitle": string
        "submitButton": any
    }
}
