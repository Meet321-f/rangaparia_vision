<?php
/**
 * Rangparia Vision - CSV Bulk Product Importer Engine
 * Handles CSV parsing, header mapping, validation, image resolution, and transactional DB insertion.
 */

require_once __DIR__ . '/../config/config.php';
require_once __DIR__ . '/../config/db.php';
require_once __DIR__ . '/functions.php';
require_once __DIR__ . '/product_form.php';

/**
 * Returns the canonical list of CSV fields supported by the importer.
 */
function piCanonicalFields(): array {
    return [
        // Basic Information
        'product_name'       => ['label' => 'Product Name',        'required' => true,  'desc' => 'e.g. Ray-Ban New Aviator RB3625'],
        'brand'              => ['label' => 'Brand Name',          'required' => true,  'desc' => 'e.g. Ray-Ban (auto-created if new)'],
        'model_number'       => ['label' => 'Model Number',        'required' => false, 'desc' => 'e.g. RB3625'],
        'sku'                => ['label' => 'SKU / Product Code',  'required' => false, 'desc' => 'Unique code (blank = auto-generate)'],
        'gender'             => ['label' => 'Gender',              'required' => false, 'desc' => 'Men, Women, Unisex, Kids (default: Unisex)'],
        'product_type'       => ['label' => 'Product Type',        'required' => false, 'desc' => 'Eyeglasses, Sunglasses, etc.'],
        'product_description'=> ['label' => 'Description',         'required' => false, 'desc' => 'Detailed product description'],
        
        // Pricing & Inventory
        'mrp'                => ['label' => 'MRP / Regular Price', 'required' => true,  'desc' => 'Original retail price (e.g. 13590)'],
        'selling_price'      => ['label' => 'Selling Price',       'required' => false, 'desc' => 'Discounted price (leave blank if same as MRP)'],
        'stock_quantity'     => ['label' => 'Stock Quantity',      'required' => true,  'desc' => 'Integer stock quantity (cannot be blank)'],
        
        // Specifications
        'frame_shape'        => ['label' => 'Frame Shape',         'required' => false, 'desc' => 'Aviator, Wayfarer, Round, Square, Cat-Eye, etc.'],
        'frame_material'     => ['label' => 'Frame Material',      'required' => false, 'desc' => 'Metal, Acetate, Plastic, Titanium, TR90, Other'],
        'frame_colour'       => ['label' => 'Frame Colour',        'required' => false, 'desc' => 'e.g. Polished Gold, Matte Black'],
        'lens_type'          => ['label' => 'Lens Type',           'required' => false, 'desc' => 'Clear, Polarized, Gradient, Photochromic, Other'],
        'lens_colour'        => ['label' => 'Lens Colour',         'required' => false, 'desc' => 'e.g. G-15 Green, Grey Gradient'],
        'frame_size'         => ['label' => 'Frame Size',          'required' => false, 'desc' => 'e.g. 58-14-140'],
        'lens_width'         => ['label' => 'Lens Width (mm)',     'required' => false, 'desc' => 'Optional width in mm'],
        'bridge_width'       => ['label' => 'Bridge Width (mm)',   'required' => false, 'desc' => 'Optional bridge in mm'],
        'temple_length'      => ['label' => 'Temple Length (mm)',  'required' => false, 'desc' => 'Optional temple length in mm'],
        'lens_height'        => ['label' => 'Lens Height (mm)',    'required' => false, 'desc' => 'Optional height in mm'],
        'product_weight'     => ['label' => 'Weight (grams)',      'required' => false, 'desc' => 'e.g. 28.5'],
        
        // Main Image & Additional Gallery
        'main_image'         => ['label' => 'Main Image',          'required' => false, 'desc' => 'URL or local image filename'],
        'image_1'            => ['label' => 'Image 1 URL/File',    'required' => false, 'desc' => 'Gallery image 1'],
        'image_1_type'       => ['label' => 'Image 1 Angle Type',  'required' => false, 'desc' => 'Front, Side, Close-up, Other'],
        'image_1_order'      => ['label' => 'Image 1 Order',       'required' => false, 'desc' => 'Display order number (e.g. 1)'],
        'image_2'            => ['label' => 'Image 2 URL/File',    'required' => false, 'desc' => 'Gallery image 2'],
        'image_2_type'       => ['label' => 'Image 2 Angle Type',  'required' => false, 'desc' => 'Front, Side, Close-up, Other'],
        'image_2_order'      => ['label' => 'Image 2 Order',       'required' => false, 'desc' => 'Display order number (e.g. 2)'],
        'image_3'            => ['label' => 'Image 3 URL/File',    'required' => false, 'desc' => 'Gallery image 3'],
        'image_3_type'       => ['label' => 'Image 3 Angle Type',  'required' => false, 'desc' => 'Front, Side, Close-up, Other'],
        'image_3_order'      => ['label' => 'Image 3 Order',       'required' => false, 'desc' => 'Display order number (e.g. 3)'],
        'image_4'            => ['label' => 'Image 4 URL/File',    'required' => false, 'desc' => 'Gallery image 4'],
        'image_4_type'       => ['label' => 'Image 4 Angle Type',  'required' => false, 'desc' => 'Front, Side, Close-up, Other'],
        'image_4_order'      => ['label' => 'Image 4 Order',       'required' => false, 'desc' => 'Display order number (e.g. 4)'],
        'image_5'            => ['label' => 'Image 5 URL/File',    'required' => false, 'desc' => 'Gallery image 5'],
        'image_5_type'       => ['label' => 'Image 5 Angle Type',  'required' => false, 'desc' => 'Front, Side, Close-up, Other'],
        'image_5_order'      => ['label' => 'Image 5 Order',       'required' => false, 'desc' => 'Display order number (e.g. 5)'],
        'image_6'            => ['label' => 'Image 6 URL/File',    'required' => false, 'desc' => 'Gallery image 6'],
        'image_6_type'       => ['label' => 'Image 6 Angle Type',  'required' => false, 'desc' => 'Front, Side, Close-up, Other'],
        'image_6_order'      => ['label' => 'Image 6 Order',       'required' => false, 'desc' => 'Display order number (e.g. 6)'],
        
        // Display & SEO
        'product_status'     => ['label' => 'Product Status',      'required' => false, 'desc' => 'Active or Draft (default: Active)'],
        'featured_product'   => ['label' => 'Featured Product',    'required' => false, 'desc' => 'Yes or No (default: No)'],
        'new_arrival'        => ['label' => 'New Arrival',         'required' => false, 'desc' => 'Yes or No (default: No)'],
        'best_seller'        => ['label' => 'Best Seller',         'required' => false, 'desc' => 'Yes or No (default: No)'],
        'seo_title'          => ['label' => 'SEO Title',           'required' => false, 'desc' => 'Meta page title (max 160)'],
        'meta_description'   => ['label' => 'Meta Description',    'required' => false, 'desc' => 'Search description (max 320)'],
    ];
}

/**
 * Returns header aliases normalized (stripped of spaces, underscores, hyphens, and lowercased).
 */
function piHeaderAliases(): array {
    return [
        // Product Name
        'productname'                 => 'product_name',
        'name'                        => 'product_name',
        'title'                       => 'product_name',
        'itemname'                    => 'product_name',
        
        // Brand Name
        'brand'                       => 'brand',
        'brandname'                   => 'brand',
        'manufacturer'                => 'brand',
        'make'                        => 'brand',
        
        // Model Number
        'model'                       => 'model_number',
        'modelnumber'                 => 'model_number',
        'modelno'                     => 'model_number',
        
        // SKU / Product Code
        'sku'                         => 'sku',
        'productcode'                 => 'sku',
        'skuproductcode'              => 'sku',        // Matches "SKU / Product Code"
        'itemcode'                    => 'sku',
        'code'                        => 'sku',
        'modelcode'                   => 'sku',
        
        // Gender
        'gender'                      => 'gender',
        
        // Product Type
        'producttype'                 => 'product_type',
        'type'                        => 'product_type',
        'itemtype'                    => 'product_type',
        
        // Product Description
        'productdescription'          => 'product_description',
        'description'                 => 'product_description',
        'details'                     => 'product_description',
        'desc'                        => 'product_description',
        
        // MRP / Original Price / Regular Price (strictly MRP, separate from Selling Price)
        'mrp'                         => 'mrp',
        'price'                       => 'mrp',
        'regularprice'                => 'mrp',
        'originalprice'               => 'mrp',
        'mrporiginalprice'            => 'mrp',       // Matches "MRP / Original Price (₹)"
        'originalmrp'                 => 'mrp',
        'mrpprice'                    => 'mrp',       // Matches "MRP / Price"
        'originalpriceinr'            => 'mrp',
        'mrpinr'                      => 'mrp',
        'retailprice'                 => 'mrp',
        'listprice'                   => 'mrp',
        'baseprice'                   => 'mrp',
        'productprice'                => 'mrp',
        
        // Selling Price / Discounted Price (strictly Selling Price, separate from MRP)
        'sellingprice'                => 'selling_price', // Matches "Selling Price (₹)"
        'sellingpriceinr'             => 'selling_price',
        'discountprice'               => 'selling_price',
        'discountedprice'             => 'selling_price',
        'saleprice'                   => 'selling_price',
        'offerprice'                  => 'selling_price',
        'specialprice'                => 'selling_price',
        'finalprice'                  => 'selling_price',
        'dealprice'                   => 'selling_price',
        
        // Stock Quantity
        'stockquantity'               => 'stock_quantity',
        'stock'                       => 'stock_quantity',
        'quantity'                    => 'stock_quantity',
        'qty'                         => 'stock_quantity',
        
        // Derived / Informational fields in CSV
        'discount'                    => 'discount',
        'discountpercentage'          => 'discount',
        'discountpercent'             => 'discount',
        'stockstatus'                 => 'stock_status',
        
        // Frame Specs
        'frameshape'                  => 'frame_shape',
        'shape'                       => 'frame_shape',
        
        'framematerial'               => 'frame_material',
        'material'                    => 'frame_material',
        
        'framecolour'                 => 'frame_colour',
        'framecolor'                  => 'frame_colour',
        'colour'                      => 'frame_colour',
        'color'                       => 'frame_colour',
        
        // Lens Specs
        'lenstype'                    => 'lens_type',
        'lenscolour'                  => 'lens_colour',
        'lenscolor'                   => 'lens_colour',
        
        // Dimensions & Weight
        'framesize'                   => 'frame_size',
        'size'                        => 'frame_size',
        'lenswidth'                   => 'lens_width',
        'bridgewidth'                 => 'bridge_width',
        'templelength'                => 'temple_length',
        'lensheight'                  => 'lens_height',
        
        'productweight'               => 'product_weight',
        'productweightgrams'          => 'product_weight', // Matches "Product Weight (grams)"
        'weight'                      => 'product_weight',
        'weightgrams'                 => 'product_weight',
        'weightg'                     => 'product_weight',
        'itemweight'                  => 'product_weight',
        
        // Main Image (Slot 0)
        'mainimage'                   => 'main_image',
        'primaryimage'                => 'main_image',
        'image'                       => 'main_image',
        'featuredimage'               => 'main_image',
        'mainimagetype'               => 'main_image_type',
        'mainimageorder'              => 'main_image_order',
        
        // Additional Images (Slots 1–6)
        'image1'                      => 'image_1',
        'image1type'                  => 'image_1_type',
        'image1order'                 => 'image_1_order',
        'additionalimage1'            => 'image_1',
        'additionalimage1type'        => 'image_1_type',
        'additionalimage1order'       => 'image_1_order',
        'galleryimage1'               => 'image_1',
        'galleryimage1type'           => 'image_1_type',
        'galleryimage1order'          => 'image_1_order',
        
        'image2'                      => 'image_2',
        'image2type'                  => 'image_2_type',
        'image2order'                 => 'image_2_order',
        'additionalimage2'            => 'image_2',
        'additionalimage2type'        => 'image_2_type',
        'additionalimage2order'       => 'image_2_order',
        'galleryimage2'               => 'image_2',
        'galleryimage2type'           => 'image_2_type',
        'galleryimage2order'          => 'image_2_order',
        
        'image3'                      => 'image_3',
        'image3type'                  => 'image_3_type',
        'image3order'                 => 'image_3_order',
        'additionalimage3'            => 'image_3',
        'additionalimage3type'        => 'image_3_type',
        'additionalimage3order'       => 'image_3_order',
        'galleryimage3'               => 'image_3',
        'galleryimage3type'           => 'image_3_type',
        'galleryimage3order'          => 'image_3_order',
        
        'image4'                      => 'image_4',
        'image4type'                  => 'image_4_type',
        'image4order'                 => 'image_4_order',
        'additionalimage4'            => 'image_4',
        'additionalimage4type'        => 'image_4_type',
        'additionalimage4order'       => 'image_4_order',
        'galleryimage4'               => 'image_4',
        'galleryimage4type'           => 'image_4_type',
        'galleryimage4order'          => 'image_4_order',
        
        'image5'                      => 'image_5',
        'image5type'                  => 'image_5_type',
        'image5order'                 => 'image_5_order',
        'additionalimage5'            => 'image_5',
        'additionalimage5type'        => 'image_5_type',
        'additionalimage5order'       => 'image_5_order',
        'galleryimage5'               => 'image_5',
        'galleryimage5type'           => 'image_5_type',
        'galleryimage5order'          => 'image_5_order',
        
        'image6'                      => 'image_6',
        'image6type'                  => 'image_6_type',
        'image6order'                 => 'image_6_order',
        'additionalimage6'            => 'image_6',
        'additionalimage6type'        => 'image_6_type',
        'additionalimage6order'       => 'image_6_order',
        'galleryimage6'               => 'image_6',
        'galleryimage6type'           => 'image_6_type',
        'galleryimage6order'          => 'image_6_order',
        
        // Display & SEO
        'productstatus'               => 'product_status',
        'status'                      => 'product_status',
        'isactive'                    => 'product_status',
        
        'featuredproduct'             => 'featured_product',
        'isfeatured'                  => 'featured_product',
        'featured'                    => 'featured_product',
        
        'newarrival'                  => 'new_arrival',
        'isnewarrival'                => 'new_arrival',
        'new'                         => 'new_arrival',
        
        'bestseller'                  => 'best_seller',
        'isbestseller'                => 'best_seller',
        
        'seotitle'                    => 'seo_title',
        'metatitle'                   => 'seo_title',
        
        'metadescription'             => 'meta_description',
        'metadesc'                    => 'meta_description',
    ];
}

/**
 * Normalizes a column header string into an alphanumeric key.
 */
function piNormalizeKey(string $key): string {
    // 1. Strip UTF-8 BOM, zero-width characters, control characters
    $key = preg_replace('/^[\xEF\xBB\xBF\xFE\xFF\x00-\x1F\x7F-\x9F\s]+/u', '', (string)$key);
    // 2. Strip currency symbols (₹, INR, Rs, $, €, £)
    $key = str_ireplace(['₹', 'rs.', 'rs', 'inr', '$', '€', '£'], '', $key);
    // 3. Keep only alphanumeric chars
    return strtolower(preg_replace('/[^a-zA-Z0-9]/', '', $key));
}

/**
 * Detects delimiter used in a CSV file.
 */
function piDetectDelimiter(string $filePath): string {
    $handle = @fopen($filePath, 'r');
    if (!$handle) return ',';
    $firstLine = fgets($handle);
    fclose($handle);
    if (!$firstLine) return ',';
    
    $delimiters = [',' => 0, ';' => 0, "\t" => 0];
    foreach ($delimiters as $delim => &$count) {
        $count = substr_count($firstLine, $delim);
    }
    arsort($delimiters);
    return key($delimiters) ?: ',';
}

/**
 * Parses a CSV file and maps headers to canonical field names.
 */
function piParseCsv(string $filePath, int $maxRows = 5000): array {
    if (!file_exists($filePath) || !is_readable($filePath)) {
        return ['success' => false, 'error' => 'CSV file does not exist or cannot be read.'];
    }

    $delimiter = piDetectDelimiter($filePath);
    $handle = @fopen($filePath, 'r');
    if (!$handle) {
        return ['success' => false, 'error' => 'Unable to open CSV file for reading.'];
    }

    // Strip UTF-8 BOM if present at start of stream
    $bom = fread($handle, 3);
    if ($bom !== "\xEF\xBB\xBF") {
        rewind($handle);
    }

    $rawHeader = fgetcsv($handle, 0, $delimiter);
    if (!$rawHeader || count($rawHeader) === 0) {
        fclose($handle);
        return ['success' => false, 'error' => 'CSV file appears to be empty or has no header row.'];
    }

    // Map raw headers to canonical keys
    $aliases = piHeaderAliases();
    $headerMap = []; // index => canonical_key
    $matchedKeys = [];

    foreach ($rawHeader as $index => $col) {
        $cleanCol = preg_replace('/^[\xEF\xBB\xBF\xFE\xFF\x00-\x1F\x7F-\x9F\s]+/u', '', (string)$col);
        $cleanCol = trim($cleanCol);
        $norm = piNormalizeKey($cleanCol);
        if (isset($aliases[$norm])) {
            $canonical = $aliases[$norm];
            $headerMap[$index] = $canonical;
            $matchedKeys[$canonical] = true;
        } else {
            $headerMap[$index] = null; // Unrecognized column
        }
    }

    // Verify minimum required headers exist and give descriptive error messages listing accepted aliases
    if (!isset($matchedKeys['product_name'])) {
        fclose($handle);
        return [
            'success' => false,
            'error' => 'Missing required column for Product Name. Accepted headers: "Product Name", "product_name", "Name", "Title".',
            'raw_headers' => $rawHeader
        ];
    }
    if (!isset($matchedKeys['brand'])) {
        fclose($handle);
        return [
            'success' => false,
            'error' => 'Missing required column for Brand Name. Accepted headers: "Brand Name", "Brand", "Manufacturer", "brand".',
            'raw_headers' => $rawHeader
        ];
    }
    if (!isset($matchedKeys['mrp'])) {
        fclose($handle);
        return [
            'success' => false,
            'error' => 'Missing required column for MRP / Price. Accepted headers: "MRP / Original Price (₹)", "MRP", "Price", "Original Price", "Original Price (₹)", "Regular Price".',
            'raw_headers' => $rawHeader
        ];
    }
    if (!isset($matchedKeys['stock_quantity'])) {
        fclose($handle);
        return [
            'success' => false,
            'error' => 'Missing required column for Stock Quantity. Accepted headers: "Stock Quantity", "stock_quantity", "Stock", "Quantity", "Qty".',
            'raw_headers' => $rawHeader
        ];
    }

    $rows = [];
    $rowNumber = 1; // 1 is header
    while (($data = fgetcsv($handle, 0, $delimiter)) !== false) {
        $rowNumber++;
        if ($rowNumber > $maxRows + 1) break;

        // Skip completely empty rows
        $nonEmpty = array_filter($data, fn($v) => trim((string)$v) !== '');
        if (empty($nonEmpty)) continue;

        $mappedRow = [];
        foreach ($data as $index => $val) {
            $key = $headerMap[$index] ?? null;
            if ($key) {
                $mappedRow[$key] = trim((string)$val);
            }
        }
        $mappedRow['_row_number'] = $rowNumber;
        $rows[] = $mappedRow;
    }

    fclose($handle);

    return [
        'success'     => true,
        'raw_headers' => $rawHeader,
        'header_map'  => $headerMap,
        'total_rows'  => count($rows),
        'rows'        => $rows
    ];
}

/**
 * Validates parsed CSV rows against database constraints and business rules.
 */
function piValidateRows(PDO $db, array $rows, array $options = [], ?string $zipDir = null): array {
    $autoCreateBrands = !empty($options['auto_create_brands']);

    // Preload existing SKUs
    $existingSkus = [];
    $stmt = $db->query("SELECT LOWER(sku) FROM products WHERE sku IS NOT NULL");
    while ($row = $stmt->fetchColumn()) {
        $existingSkus[strtolower($row)] = true;
    }

    // Preload existing Brands
    $brandsMap = []; // lowercase name => ['id' => id, 'name' => real_name]
    $bStmt = $db->query("SELECT id, name FROM brands");
    while ($b = $bStmt->fetch(PDO::FETCH_ASSOC)) {
        $brandsMap[strtolower(trim($b['name']))] = $b;
    }

    $validated = [];
    $seenSkusInBatch = [];
    $newBrandsToCreate = [];
    $validCount = 0;
    $errorCount = 0;
    $warningCount = 0;

    $opts = pfOptions();
    $validGenders = array_map('strtolower', $opts['genders']);
    $validTypes = array_map('strtolower', $opts['types']);

    foreach ($rows as $r) {
        $rowNum   = (int)$r['_row_number'];
        $errors   = [];
        $warnings = [];
        $data     = $r;

        // 1. Product Name (Required)
        $name = trim($r['product_name'] ?? '');
        if ($name === '') {
            $errors[] = 'Product Name is required.';
        } elseif (mb_strlen($name) > 200) {
            $errors[] = 'Product Name exceeds 200 characters limit (' . mb_strlen($name) . ').';
        }
        $data['name'] = $name;

        // 2. Brand Name (Required / Matched or Auto-created)
        $brandRaw = trim($r['brand'] ?? '');
        $brandLower = strtolower($brandRaw);
        $brandId = null;
        if ($brandRaw === '') {
            $errors[] = 'Brand Name is required.';
        } else {
            if (isset($brandsMap[$brandLower])) {
                $brandId = (int)$brandsMap[$brandLower]['id'];
                $data['brand_name'] = $brandsMap[$brandLower]['name'];
            } elseif ($autoCreateBrands) {
                $warnings[] = 'Brand "' . $brandRaw . '" does not exist yet and will be automatically created.';
                $newBrandsToCreate[$brandLower] = $brandRaw;
                $data['brand_name'] = $brandRaw;
            } else {
                $errors[] = 'Brand "' . $brandRaw . '" does not exist in the database.';
            }
        }
        $data['brand_id'] = $brandId;

        // 3. SKU / Product Code
        $sku = trim($r['sku'] ?? '');
        if ($sku === '') {
            $warnings[] = 'SKU is blank — a unique code will be auto-generated.';
            $data['sku_generated'] = true;
        } else {
            $data['sku_generated'] = false;
            if (!preg_match('~^[A-Za-z0-9][A-Za-z0-9._/\-]{0,49}$~', $sku)) {
                $errors[] = 'SKU "' . $sku . '" contains invalid characters (letters, numbers, dot, dash, underscore, slash allowed, max 50).';
            } else {
                $skuLower = strtolower($sku);
                if (isset($existingSkus[$skuLower])) {
                    $errors[] = 'SKU "' . $sku . '" is already used by an existing product in the database.';
                } elseif (isset($seenSkusInBatch[$skuLower])) {
                    $errors[] = 'Duplicate SKU "' . $sku . '" detected within this CSV file (first seen at row ' . $seenSkusInBatch[$skuLower] . ').';
                } else {
                    $seenSkusInBatch[$skuLower] = $rowNum;
                }
            }
        }
        $data['sku'] = $sku;

        // 4. MRP / Regular Price (Required, numeric > 0)
        $mrpRaw = trim($r['mrp'] ?? '');
        $mrpClean = preg_replace('/[^\d.]/', '', $mrpRaw);
        $mrp = null;
        if ($mrpRaw === '' || $mrpClean === '') {
            $errors[] = 'MRP / Regular Price is required.';
        } elseif (!is_numeric($mrpClean)) {
            $errors[] = 'MRP must be a valid number (got "' . $mrpRaw . '").';
        } else {
            $mrp = round((float)$mrpClean, 2);
            if ($mrp <= 0) {
                $errors[] = 'MRP must be greater than zero.';
            } elseif ($mrp > 99999999.99) {
                $errors[] = 'MRP exceeds maximum allowed price limit.';
            }
        }
        $data['price'] = $mrp;

        // 5. Selling Price (strictly mapped independently from MRP)
        $sellRaw = trim($r['selling_price'] ?? '');
        $sellClean = preg_replace('/[^\d.]/', '', $sellRaw);
        $sellingPrice = null;
        if ($sellRaw !== '' && $sellClean !== '') {
            if (!is_numeric($sellClean)) {
                $errors[] = 'Selling Price must be a valid number (got "' . $sellRaw . '").';
            } else {
                $sellingPrice = round((float)$sellClean, 2);
                if ($sellingPrice <= 0) {
                    $errors[] = 'Selling Price must be greater than zero.';
                } elseif ($mrp !== null && $sellingPrice > $mrp) {
                    $errors[] = 'Selling Price (' . $sellingPrice . ') cannot be higher than MRP (' . $mrp . ').';
                }
            }
        } else {
            $sellingPrice = $mrp; // Same as MRP when left blank
        }
        $data['selling_price'] = $sellingPrice;

        // 6. Stock Quantity (CRITICAL: Must not be blank, must be non-negative integer >= 0)
        $stockRaw = trim($r['stock_quantity'] ?? '');
        $stock = null;
        if ($stockRaw === '') {
            $errors[] = 'Stock quantity is required and cannot be blank.';
        } elseif (!ctype_digit($stockRaw) && (!is_numeric($stockRaw) || (int)$stockRaw < 0 || (string)(int)$stockRaw !== $stockRaw)) {
            $errors[] = 'Stock quantity must be a non-negative integer (e.g. 0, 10). Got "' . $stockRaw . '".';
        } else {
            $stock = (int)$stockRaw;
        }
        $data['stock_quantity'] = $stock;

        // 7. Gender & Product Type
        $genderRaw = trim($r['gender'] ?? 'Unisex');
        $genderIdx = array_search(strtolower($genderRaw), $validGenders, true);
        $data['gender'] = ($genderIdx !== false) ? $opts['genders'][$genderIdx] : 'Unisex';

        $typeRaw = trim($r['product_type'] ?? 'Eyeglasses');
        $typeIdx = array_search(strtolower($typeRaw), $validTypes, true);
        $data['product_type'] = ($typeIdx !== false) ? $opts['types'][$typeIdx] : 'Eyeglasses';

        // 8. Size calculation (frame_size or width-bridge-temple)
        $frameSize = trim($r['frame_size'] ?? '');
        if ($frameSize === '') {
            $lw = trim($r['lens_width'] ?? '');
            $bw = trim($r['bridge_width'] ?? '');
            $tl = trim($r['temple_length'] ?? '');
            if ($lw !== '' && $bw !== '' && $tl !== '') {
                $frameSize = "{$lw}-{$bw}-{$tl} mm";
            }
        }
        $data['size'] = mb_substr($frameSize, 0, 50);

        // 9. Status & Boolean Flags
        $statusRaw = strtolower(trim($r['product_status'] ?? 'Active'));
        $data['is_active'] = in_array($statusRaw, ['active', '1', 'yes', 'true', 'publish', 'published'], true) ? 1 : 0;

        $featRaw = strtolower(trim($r['featured_product'] ?? 'No'));
        $data['is_featured'] = in_array($featRaw, ['1', 'yes', 'true'], true) ? 1 : 0;

        $newRaw = strtolower(trim($r['new_arrival'] ?? 'No'));
        $data['is_new_arrival'] = in_array($newRaw, ['1', 'yes', 'true'], true) ? 1 : 0;

        $bestRaw = strtolower(trim($r['best_seller'] ?? 'No'));
        $data['is_bestseller'] = in_array($bestRaw, ['1', 'yes', 'true'], true) ? 1 : 0;

        // 10. Specifications
        $data['model_number']   = mb_substr(trim($r['model_number'] ?? ''), 0, 80);
        $data['description']    = trim($r['product_description'] ?? '');
        $data['frame_shape']    = mb_substr(trim($r['frame_shape'] ?? ''), 0, 60);
        $data['frame_material'] = mb_substr(trim($r['frame_material'] ?? ''), 0, 60);
        $data['frame_color']    = mb_substr(trim($r['frame_colour'] ?? ($r['frame_color'] ?? '')), 0, 60);
        $data['lens_type']      = mb_substr(trim($r['lens_type'] ?? ''), 0, 60);
        $data['lens_color']     = mb_substr(trim($r['lens_colour'] ?? ($r['lens_color'] ?? '')), 0, 60);
        
        $weightRaw = trim($r['product_weight'] ?? '');
        $data['product_weight'] = (is_numeric($weightRaw) && (float)$weightRaw > 0) ? round((float)$weightRaw, 2) : null;
        
        $data['seo_title']        = mb_substr(trim($r['seo_title'] ?? ''), 0, 160);
        $data['meta_description'] = mb_substr(trim($r['meta_description'] ?? ''), 0, 320);

        // 11. Images Check
        $imagesList = [];
        $mainImg = trim($r['main_image'] ?? '');
        if ($mainImg !== '') {
            $imgCheck = piValidateImageRef($mainImg, $zipDir);
            if ($imgCheck['valid']) {
                $mainType = trim($r['main_image_type'] ?? 'Front') ?: 'Front';
                $mainOrdRaw = trim($r['main_image_order'] ?? '0');
                $mainOrdVal = (is_numeric($mainOrdRaw) && (int)$mainOrdRaw >= 0) ? (int)$mainOrdRaw : 0;
                $imagesList[] = [
                    'ref'     => $mainImg,
                    'type'    => $mainType,
                    'order'   => $mainOrdVal,
                    'is_main' => true,
                    'mode'    => $imgCheck['mode']
                ];
            } else {
                $warnings[] = 'Main image warning: ' . $imgCheck['reason'];
            }
        } else {
            $warnings[] = 'No main image specified (product placeholder will be used).';
        }

        for ($i = 1; $i <= 6; $i++) {
            $extraImg = trim($r['image_' . $i] ?? '');
            if ($extraImg !== '') {
                $imgCheck = piValidateImageRef($extraImg, $zipDir);
                if ($imgCheck['valid']) {
                    $lbl = trim($r['image_' . $i . '_type'] ?? '');
                    if (!in_array($lbl, $opts['image_labels'], true)) $lbl = 'Side';
                    $ord = trim($r['image_' . $i . '_order'] ?? '');
                    $ordVal = (is_numeric($ord) && (int)$ord >= 0) ? (int)$ord : $i;
                    $imagesList[] = [
                        'ref'   => $extraImg,
                        'type'  => $lbl,
                        'order' => $ordVal,
                        'is_main' => false,
                        'mode'  => $imgCheck['mode']
                    ];
                } else {
                    $warnings[] = 'Gallery Image ' . $i . ' warning: ' . $imgCheck['reason'];
                }
            }
        }
        $data['images'] = $imagesList;

        $isValid = count($errors) === 0;
        if ($isValid) {
            $validCount++;
            if (count($warnings) > 0) $warningCount++;
        } else {
            $errorCount++;
        }

        $validated[] = [
            'row_number' => $rowNum,
            'is_valid'   => $isValid,
            'errors'     => $errors,
            'warnings'   => $warnings,
            'data'       => $data,
        ];
    }

    return [
        'total'          => count($rows),
        'valid_count'    => $validCount,
        'error_count'    => $errorCount,
        'warning_count'  => $warningCount,
        'new_brands'     => array_values($newBrandsToCreate),
        'validated_rows' => $validated,
    ];
}

/**
 * Validates an image reference (URL, local uploads path, or ZIP file name).
 */
function piValidateImageRef(string $ref, ?string $zipDir = null): array {
    $ref = trim($ref);
    if ($ref === '') return ['valid' => false, 'reason' => 'Empty image path'];

    // 1. External URL
    if (preg_match('~^https?://~i', $ref)) {
        if (!filter_var($ref, FILTER_VALIDATE_URL)) {
            return ['valid' => false, 'reason' => 'Invalid URL syntax'];
        }
        if (mb_strlen($ref) > 255) {
            return ['valid' => false, 'reason' => 'Image URL exceeds 255 characters limit'];
        }
        return ['valid' => true, 'mode' => 'url'];
    }

    // 2. File in extracted ZIP staging directory
    if ($zipDir && is_dir($zipDir)) {
        $cleanName = basename($ref);
        $candidate = $zipDir . DIRECTORY_SEPARATOR . $cleanName;
        if (file_exists($candidate) && is_file($candidate)) {
            return ['valid' => true, 'mode' => 'zip_file', 'path' => $candidate];
        }
        // Case-insensitive recursive match in ZIP directory
        $matched = piFindFileInDir($zipDir, $cleanName);
        if ($matched) {
            return ['valid' => true, 'mode' => 'zip_file', 'path' => $matched];
        }
    }

    // 3. Existing local file under ROOT_PATH
    $localPath = ROOT_PATH . ltrim($ref, '/\\');
    if (file_exists($localPath) && is_file($localPath)) {
        return ['valid' => true, 'mode' => 'local_file', 'path' => $ref];
    }

    // 4. Existing file under uploads/products/
    $uploadPath = ROOT_PATH . 'uploads' . DIRECTORY_SEPARATOR . 'products' . DIRECTORY_SEPARATOR . basename($ref);
    if (file_exists($uploadPath) && is_file($uploadPath)) {
        return ['valid' => true, 'mode' => 'local_file', 'path' => 'uploads/products/' . basename($ref)];
    }

    return ['valid' => false, 'reason' => 'Image file "' . $ref . '" was not found in uploads or ZIP archive.'];
}

/**
 * Helper to find a file case-insensitively in a folder.
 */
function piFindFileInDir(string $dir, string $filename): ?string {
    if (!is_dir($dir)) return null;
    $target = strtolower($filename);
    $it = new RecursiveIteratorIterator(new RecursiveDirectoryIterator($dir, RecursiveDirectoryIterator::SKIP_DOTS));
    foreach ($it as $file) {
        if ($file->isFile() && strtolower($file->getFilename()) === $target) {
            return $file->getPathname();
        }
    }
    return null;
}

/**
 * Safely extracts an uploaded ZIP file to a temporary staging folder.
 */
function piExtractZip(array $zipFile): array {
    if (!class_exists('ZipArchive')) {
        return ['success' => false, 'error' => 'ZipArchive PHP extension is not available on this server.'];
    }
    if (($zipFile['error'] ?? UPLOAD_ERR_NO_FILE) !== UPLOAD_ERR_OK) {
        return ['success' => false, 'error' => 'ZIP upload failed (error code ' . (int)($zipFile['error'] ?? 0) . ').'];
    }

    $tmpDir = ROOT_PATH . 'uploads' . DIRECTORY_SEPARATOR . 'tmp_import' . DIRECTORY_SEPARATOR . 'zip_' . bin2hex(random_bytes(8));
    if (!@mkdir($tmpDir, 0755, true)) {
        return ['success' => false, 'error' => 'Failed to create staging directory for ZIP extraction.'];
    }

    $zip = new ZipArchive();
    $res = $zip->open($zipFile['tmp_name']);
    if ($res !== true) {
        return ['success' => false, 'error' => 'Could not open ZIP archive (code ' . $res . ').'];
    }

    $allowedExts = ['jpg', 'jpeg', 'png', 'webp', 'gif'];
    $extractedCount = 0;
    for ($i = 0; $i < $zip->numFiles; $i++) {
        $entryName = $zip->getNameIndex($i);
        // Skip directories and metadata folders (e.g. __MACOSX)
        if (str_ends_with($entryName, '/') || str_contains($entryName, '__MACOSX')) continue;
        $ext = strtolower(pathinfo($entryName, PATHINFO_EXTENSION));
        if (!in_array($ext, $allowedExts, true)) continue;

        $destFile = $tmpDir . DIRECTORY_SEPARATOR . basename($entryName);
        copy("zip://" . $zipFile['tmp_name'] . "#" . $entryName, $destFile);
        $extractedCount++;
    }
    $zip->close();

    return [
        'success'   => true,
        'dir'       => $tmpDir,
        'count'     => $extractedCount,
    ];
}

/**
 * Executes database insertion for all valid products.
 */
function piImportProducts(PDO $db, array $validatedProducts, array $options = [], ?string $zipDir = null): array {
    $downloadRemote = !empty($options['download_images']);
    $autoCreateBrands = !empty($options['auto_create_brands']);

    $importedIds = [];
    $importedProducts = [];
    $errors = [];
    $movedDiskFiles = [];

    // Preload brands
    $brandsMap = [];
    $bStmt = $db->query("SELECT id, name FROM brands");
    while ($b = $bStmt->fetch(PDO::FETCH_ASSOC)) {
        $brandsMap[strtolower(trim($b['name']))] = (int)$b['id'];
    }

    $insertBrandStmt = $db->prepare("INSERT INTO brands (name, slug, is_active) VALUES (?, ?, 1)");
    $insertProdStmt = $db->prepare("INSERT INTO products
        (sku, model_number, name, slug, brand_id, category_id, gender, product_type,
         frame_shape, frame_material, frame_color, lens_color, lens_type, size, product_weight,
         short_description, description, price, discount_price, stock_quantity,
         is_featured, is_new_arrival, is_bestseller, is_active, seo_title, meta_description)
        VALUES
        (:sku, :model, :name, :slug, :brand, :cat, :gender, :ptype,
         :shape, :material, :fcolor, :lcolor, :ltype, :size, :weight,
         :short, :descr, :price, :disc, :stock,
         :feat, :newa, :best, :active, :seot, :meta)");

    $insertImgStmt = $db->prepare("INSERT INTO product_images (product_id, image_path, alt_text, display_order) VALUES (?, ?, ?, ?)");
    $updatePrimaryStmt = $db->prepare("UPDATE products SET primary_image = ?, hover_image = ? WHERE id = ?");

    $productsDir = ROOT_PATH . 'uploads' . DIRECTORY_SEPARATOR . 'products' . DIRECTORY_SEPARATOR;
    if (!is_dir($productsDir)) @mkdir($productsDir, 0755, true);

    try {
        $db->beginTransaction();

        foreach ($validatedProducts as $item) {
            $rowNum = $item['row_number'];
            $v = $item['data'];

            // 1. Resolve Brand
            $brandName = $v['brand_name'] ?? '';
            $brandLower = strtolower($brandName);
            $brandId = null;

            if (isset($brandsMap[$brandLower])) {
                $brandId = $brandsMap[$brandLower];
            } elseif ($autoCreateBrands && $brandName !== '') {
                $brandSlug = slugify($brandName);
                $insertBrandStmt->execute([$brandName, $brandSlug]);
                $brandId = (int)$db->lastInsertId();
                $brandsMap[$brandLower] = $brandId;
            }

            // 2. Resolve SKU
            $sku = $v['sku'];
            if (empty($sku) || !empty($v['sku_generated'])) {
                $sku = pfGenerateSku($db);
            }

            // 3. Resolve Unique Slug
            $slug = slugify($v['name'] . '-' . $sku);
            $baseSlug = $slug;
            $n = 2;
            $chkSlug = $db->prepare("SELECT 1 FROM products WHERE slug = ? LIMIT 1");
            while (true) {
                $chkSlug->execute([$slug]);
                if (!$chkSlug->fetchColumn()) break;
                $slug = $baseSlug . '-' . $n++;
            }

            // 4. Selling Price & Discounts
            $mrp = $v['price'];
            $sell = $v['selling_price'];
            $discountCol = ($sell !== null && $sell < $mrp) ? $sell : null;

            // 5. Short Description
            $desc = $v['description'] ?? '';
            $shortDesc = ($desc !== '') ? mb_substr(trim(preg_replace('~\s+~', ' ', strip_tags($desc))), 0, 300) : null;

            // 6. Insert Product
            $insertProdStmt->execute([
                ':sku'      => $sku,
                ':model'    => $v['model_number'] ?: null,
                ':name'     => $v['name'],
                ':slug'     => $slug,
                ':brand'    => $brandId,
                ':cat'      => null, // Category optional/removed
                ':gender'   => $v['gender'],
                ':ptype'    => $v['product_type'],
                ':shape'    => $v['frame_shape'] ?: null,
                ':material' => $v['frame_material'] ?: null,
                ':fcolor'   => $v['frame_color'] ?: null,
                ':lcolor'   => $v['lens_color'] ?: null,
                ':ltype'    => $v['lens_type'] ?: null,
                ':size'     => $v['size'] ?: null,
                ':weight'   => $v['product_weight'],
                ':short'    => $shortDesc,
                ':descr'    => $desc ?: null,
                ':price'    => $mrp,
                ':disc'     => $discountCol,
                ':stock'    => (int)$v['stock_quantity'],
                ':feat'     => (int)$v['is_featured'],
                ':newa'     => (int)$v['is_new_arrival'],
                ':best'     => (int)$v['is_bestseller'],
                ':active'   => (int)$v['is_active'],
                ':seot'     => $v['seo_title'] ?: null,
                ':meta'     => $v['meta_description'] ?: null,
            ]);

            $newProductId = (int)$db->lastInsertId();
            $importedIds[] = $newProductId;

            // 7. Process & Store Gallery Images
            $storedImages = []; // ['path' => ..., 'order' => ..., 'label' => ...]
            if (!empty($v['images']) && is_array($v['images'])) {
                foreach ($v['images'] as $imgItem) {
                    $ref = $imgItem['ref'];
                    $mode = $imgItem['mode'];
                    $storedPath = null;

                    if ($mode === 'url') {
                        if ($downloadRemote) {
                            $downloaded = piDownloadRemoteImage($ref);
                            if ($downloaded) {
                                $storedPath = $downloaded;
                                $movedDiskFiles[] = ROOT_PATH . $downloaded;
                            } else {
                                $storedPath = $ref; // Fallback to URL
                            }
                        } else {
                            $storedPath = $ref;
                        }
                    } elseif ($mode === 'zip_file' && !empty($imgItem['path']) && file_exists($imgItem['path'])) {
                        // Copy from ZIP staging to uploads/products/
                        $ext = strtolower(pathinfo($imgItem['path'], PATHINFO_EXTENSION)) ?: 'jpg';
                        $destName = 'rp_imp_' . bin2hex(random_bytes(8)) . '.' . $ext;
                        $destRel = 'uploads/products/' . $destName;
                        if (@copy($imgItem['path'], ROOT_PATH . $destRel)) {
                            $storedPath = $destRel;
                            $movedDiskFiles[] = ROOT_PATH . $destRel;
                        }
                    } elseif ($mode === 'local_file' && !empty($imgItem['path'])) {
                        $storedPath = $imgItem['path'];
                    }

                    if ($storedPath) {
                        $insertImgStmt->execute([$newProductId, $storedPath, $imgItem['type'], (int)$imgItem['order']]);
                        $storedImages[] = [
                            'path'  => $storedPath,
                            'order' => (int)$imgItem['order'],
                            'is_main' => !empty($imgItem['is_main'])
                        ];
                    }
                }
            }

            // 8. Assign Primary & Hover Images
            $primaryPath = null;
            $hoverPath = null;

            if (!empty($storedImages)) {
                // Find primary (is_main = true or lowest order)
                foreach ($storedImages as $im) {
                    if ($im['is_main']) {
                        $primaryPath = $im['path'];
                        break;
                    }
                }
                if (!$primaryPath) {
                    usort($storedImages, fn($a, $b) => $a['order'] <=> $b['order']);
                    $primaryPath = $storedImages[0]['path'];
                }
                // Hover is next distinct image
                foreach ($storedImages as $im) {
                    if ($im['path'] !== $primaryPath) {
                        $hoverPath = $im['path'];
                        break;
                    }
                }
                $updatePrimaryStmt->execute([$primaryPath, $hoverPath, $newProductId]);
            }

            $importedProducts[] = [
                'id'            => $newProductId,
                'name'          => $v['name'],
                'sku'           => $sku,
                'brand_name'    => $brandName,
                'price'         => $mrp,
                'selling_price' => $sell,
                'stock'         => (int)$v['stock_quantity'],
                'primary_image' => $primaryPath,
                'row_number'    => $rowNum
            ];
        }

        $db->commit();
    } catch (Throwable $e) {
        if ($db->inTransaction()) $db->rollBack();
        // Rollback any newly copied files to disk
        foreach ($movedDiskFiles as $file) {
            if (file_exists($file)) @unlink($file);
        }
        return [
            'success'   => false,
            'error'     => 'Import failed: ' . $e->getMessage(),
            'imported'  => 0,
            'products'  => []
        ];
    }

    // Clean up temporary ZIP staging directory if present
    if ($zipDir && is_dir($zipDir)) {
        piDeleteDirRecursive($zipDir);
    }

    return [
        'success'   => true,
        'imported'  => count($importedIds),
        'products'  => $importedProducts,
    ];
}

/**
 * Downloads a remote image and saves it to uploads/products/.
 */
function piDownloadRemoteImage(string $url): ?string {
    $url = trim($url);
    if (!filter_var($url, FILTER_VALIDATE_URL)) return null;

    $ctx = stream_context_create([
        'http' => [
            'method'  => 'GET',
            'timeout' => 8,
            'header'  => "User-Agent: Mozilla/5.0 (Windows NT 10.0; Win64; x64)\r\n"
        ],
        'ssl'  => [
            'verify_peer'      => false,
            'verify_peer_name' => false,
        ]
    ]);

    $data = @file_get_contents($url, false, $ctx);
    if ($data === false || strlen($data) < 100) return null;

    // Detect image type
    $finfo = new finfo(FILEINFO_MIME_TYPE);
    $mime = $finfo->buffer($data);
    $opts = pfOptions();
    $ext = $opts['mimes'][$mime][0] ?? 'jpg';

    $name = 'rp_imp_' . bin2hex(random_bytes(10)) . '.' . $ext;
    $rel = 'uploads/products/' . $name;
    $abs = ROOT_PATH . $rel;

    if (@file_put_contents($abs, $data) === false) return null;
    return $rel;
}

/**
 * Recursively deletes a directory.
 */
function piDeleteDirRecursive(string $dir): void {
    if (!is_dir($dir)) return;
    $items = new RecursiveIteratorIterator(
        new RecursiveDirectoryIterator($dir, RecursiveDirectoryIterator::SKIP_DOTS),
        RecursiveIteratorIterator::CHILD_FIRST
    );
    foreach ($items as $item) {
        if ($item->isDir()) {
            @rmdir($item->getRealPath());
        } else {
            @unlink($item->getRealPath());
        }
    }
    @rmdir($dir);
}

/**
 * Generates downloadable CSV template with headers and optional sample data.
 */
function piGenerateCsvTemplate(bool $includeSample = true): string {
    $canonical = piCanonicalFields();
    $headers = array_keys($canonical);

    $fp = fopen('php://temp', 'r+');
    fputcsv($fp, $headers);

    if ($includeSample) {
        $sampleRow1 = [
            'product_name'        => 'Ray-Ban New Aviator RB3625 919631 Gold Green Sunglasses',
            'brand'               => 'Ray-Ban',
            'model_number'        => 'RB3625',
            'sku'                 => '0RB3625-919631-58',
            'gender'              => 'Men',
            'product_type'        => 'Sunglasses',
            'product_description' => 'An evolution of the iconic 1937 Ray-Ban pilot design, the New Aviator RB3625 919631 features a polished gold metal frame with premium engravings, paired with solid G-15 green crystal lenses.',
            'mrp'                 => '13590',
            'selling_price'       => '13590',
            'stock_quantity'      => '15',
            'frame_shape'         => 'Aviator',
            'frame_material'      => 'Metal',
            'frame_colour'        => 'Polished Gold',
            'lens_type'           => 'Other',
            'lens_colour'         => 'G-15 Green',
            'frame_size'          => '58-14-140',
            'lens_width'          => '58',
            'bridge_width'        => '14',
            'temple_length'       => '140',
            'lens_height'         => '48',
            'product_weight'      => '32',
            'main_image'          => 'https://images2.ray-ban.com//prod-onecp-record-files/pieyewear/306839f4-bfa6-4dbe-bd42-b361013e5f8d/0RB3625__919631__STD__shad__qt.png?impolicy=RB_Product_clone&width=700&bgc=%23f2f2f2',
            'image_1'             => '',
            'image_1_type'        => 'Side',
            'image_1_order'       => '1',
            'image_2'             => '',
            'image_2_type'        => 'Close-up',
            'image_2_order'       => '2',
            'image_3'             => '',
            'image_3_type'        => 'Front',
            'image_3_order'       => '3',
            'image_4'             => '',
            'image_4_type'        => 'Other',
            'image_4_order'       => '4',
            'image_5'             => '',
            'image_5_type'        => 'Other',
            'image_5_order'       => '5',
            'image_6'             => '',
            'image_6_type'        => 'Other',
            'image_6_order'       => '6',
            'product_status'      => 'Active',
            'featured_product'    => 'Yes',
            'new_arrival'         => 'No',
            'best_seller'         => 'Yes',
            'seo_title'           => 'Ray-Ban New Aviator RB3625 919631 Gold Men Sunglasses | Rangparia Vision',
            'meta_description'    => 'Shop authentic Ray-Ban New Aviator RB3625 919631 men sunglasses in Polished Gold metal frame with G-15 Green lenses (58-14-140) at Rangparia Vision.',
        ];

        $sampleRow2 = [
            'product_name'        => 'Ray-Ban Original Wayfarer Classic RB2140 901 Black Sunglasses',
            'brand'               => 'Ray-Ban',
            'model_number'        => 'RB2140',
            'sku'                 => '0RB2140-901-50',
            'gender'              => 'Men',
            'product_type'        => 'Sunglasses',
            'product_description' => 'Crafted from durable polished black acetate since 1952, the Ray-Ban Original Wayfarer Classic RB2140 delivers timeless style fitted with classic G-15 green lenses.',
            'mrp'                 => '12790',
            'selling_price'       => '11490',
            'stock_quantity'      => '20',
            'frame_shape'         => 'Wayfarer',
            'frame_material'      => 'Acetate',
            'frame_colour'        => 'Polished Black',
            'lens_type'           => 'Other',
            'lens_colour'         => 'G-15 Green',
            'frame_size'          => '50-22-150',
            'lens_width'          => '50',
            'bridge_width'        => '22',
            'temple_length'       => '150',
            'lens_height'         => '41',
            'product_weight'      => '45',
            'main_image'          => 'https://images2.ray-ban.com//prod-onecp-record-files/pieyewear/298c1087-b9f4-4c25-9a73-b35d00c66100/0RB2140__901__P21__shad__fr.png?impolicy=RB_Product_clone&width=700&bgc=%23f2f2f2',
            'image_1'             => '',
            'image_1_type'        => 'Side',
            'image_1_order'       => '1',
            'image_2'             => '',
            'image_2_type'        => 'Close-up',
            'image_2_order'       => '2',
            'image_3'             => '',
            'image_3_type'        => 'Front',
            'image_3_order'       => '3',
            'image_4'             => '',
            'image_4_type'        => 'Other',
            'image_4_order'       => '4',
            'image_5'             => '',
            'image_5_type'        => 'Other',
            'image_5_order'       => '5',
            'image_6'             => '',
            'image_6_type'        => 'Other',
            'image_6_order'       => '6',
            'product_status'      => 'Active',
            'featured_product'    => 'Yes',
            'new_arrival'         => 'No',
            'best_seller'         => 'Yes',
            'seo_title'           => 'Ray-Ban Original Wayfarer Classic RB2140 901 Black Sunglasses | Rangparia Vision',
            'meta_description'    => 'Buy genuine Ray-Ban Original Wayfarer Classic RB2140 901 sunglasses with Polished Black acetate frame at Rangparia Vision.',
        ];

        fputcsv($fp, $sampleRow1);
        fputcsv($fp, $sampleRow2);
    }

    rewind($fp);
    $csv = stream_get_contents($fp);
    fclose($fp);
    return $csv;
}
