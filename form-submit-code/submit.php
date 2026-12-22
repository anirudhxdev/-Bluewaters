<?php
// Include all necessary PHPMailer files
require 'phpmailer/Exception.php';
require 'phpmailer/PHPMailer.php';
require 'phpmailer/SMTP.php';

header('Content-Type: application/json; charset=utf-8');

// Initialize the PHPMailer object
$mail = new PHPMailer\PHPMailer\PHPMailer;

$first_name = $last_name = $phone = $email = $address = "";
$area_city = $pin_code = $pickup_date = $pickup_time = $services_list = $additional_instructions = "";
$subject_line = "";
$first_name_err = $last_name_err = $phone_err = $email_err = $address_err = "";
$area_city_err = $pin_code_err = $pickup_date_err = $pickup_time_err = $subject_err = "";
$subscribe_email = "";
$subscribe_email_err = "";

$response = array();  // Prepare response array

/**
 * Escapes user-supplied text before embedding into HTML email content.
 */
function escape_html($value) {
    return htmlspecialchars((string) $value, ENT_QUOTES, 'UTF-8');
}

/**
 * Formats a YYYY-MM-DD date string or HH:MM time string cleanly when valid.
 */
function format_date_display($rawDate) {
    $dt = DateTimeImmutable::createFromFormat('Y-m-d', (string) $rawDate);
    return $dt ? $dt->format('D, d M Y') : (string) $rawDate;
}

function format_time_display($rawTime) {
    $value = trim((string) $rawTime);
    $dt = DateTimeImmutable::createFromFormat('H:i', $value)
        ?: DateTimeImmutable::createFromFormat('H:i:s', $value);
    return $dt ? $dt->format('h:i A') : $value;
}

/**
 * Renders selected services as Bluewaters pill badges for HTML email.
 */
function build_service_pills($servicesArray) {
    if (!is_array($servicesArray)) {
        return '<span style="color:#64748B;">Not specified</span>';
    }
    $cleaned = array_filter(array_map('trim', $servicesArray), function ($item) {
        return $item !== '';
    });
    if (empty($cleaned)) {
        return '<span style="color:#64748B;">Not specified</span>';
    }
    $pills = array();
    foreach ($cleaned as $service) {
        $pills[] = '<span style="display:inline-block;margin:2px 6px 2px 0;padding:4px 11px;background-color:#E8F2FC;border:1px solid #BFE0FA;border-radius:999px;font-size:12px;font-weight:600;color:#30285B;">' .
            escape_html($service) .
            '</span>';
    }
    return implode('', $pills);
}

/**
 * Configures shared SMTP settings and recipients on the PHPMailer instance.
 */
function configure_mailer($mail, $replyToEmail = '', $replyToName = '') {
    $mail->isSMTP();
    $mail->Host = 'smtp.gmail.com';
    $mail->SMTPAuth = true;
    $mail->Username = 'skmdcorp@gmail.com';
    $mail->Password = 'ojwl mrkj ujfp xozv';
    $mail->SMTPSecure = PHPMailer\PHPMailer\PHPMailer::ENCRYPTION_STARTTLS;
    $mail->Port = 587;
    $mail->CharSet = 'UTF-8';

    $mail->setFrom('skmdcorp@gmail.com', 'Blue Waters Laundry');
    $mail->addAddress('anirudhpatil2712@gmail.com');

    if (!empty($replyToEmail) && filter_var($replyToEmail, FILTER_VALIDATE_EMAIL)) {
        $mail->addReplyTo($replyToEmail, $replyToName);
    }
}

/**
 * Builds a responsive, Gmail-safe Bluewaters HTML notification email.
 */
function render_bluewaters_email($options) {
    $badge = escape_html($options['badge'] ?? 'NOTIFICATION');
    $title = escape_html($options['title'] ?? 'New Website Submission');
    $intro = escape_html($options['intro'] ?? '');
    $rows = $options['rows'] ?? array();
    $calloutLabel = $options['calloutLabel'] ?? '';
    $calloutHtml = $options['calloutHtml'] ?? '';
    $ctaHref = $options['ctaHref'] ?? '';
    $ctaLabel = $options['ctaLabel'] ?? '';
    $timestamp = (new DateTimeImmutable('now', new DateTimeZone('Asia/Kolkata')))->format('d M Y, h:i A') . ' IST';

    $rowsHtml = '';
    foreach ($rows as $index => $row) {
        $bg = ($index % 2 === 0) ? '#FFFFFF' : '#F8FAFC';
        $rowsHtml .= '<tr>' .
            '<td width="36%" valign="top" style="padding:12px 16px;background-color:' . $bg . ';border-bottom:1px solid #E2E8F0;font-family:\'Segoe UI\',Arial,sans-serif;font-size:12px;font-weight:700;letter-spacing:0.05em;text-transform:uppercase;color:#64748B;">' .
            escape_html($row['label']) .
            '</td>' .
            '<td width="64%" valign="top" style="padding:12px 16px;background-color:' . $bg . ';border-bottom:1px solid #E2E8F0;font-family:\'Segoe UI\',Arial,sans-serif;font-size:14px;font-weight:600;line-height:1.5;color:#30285B;">' .
            $row['valueHtml'] .
            '</td>' .
            '</tr>';
    }

    $tableBlock = '';
    if (!empty($rowsHtml)) {
        $tableBlock = '<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="border-collapse:separate;border-spacing:0;border:1px solid #E2E8F0;border-radius:12px;overflow:hidden;margin-top:20px;">' .
            $rowsHtml .
            '</table>';
    }

    $calloutBlock = '';
    if (!empty($calloutLabel) && !empty($calloutHtml)) {
        $calloutBlock = '<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="margin-top:18px;background-color:#F5F7FA;border-left:4px solid #2798E8;border-radius:8px;">' .
            '<tr><td style="padding:14px 16px;font-family:\'Segoe UI\',Arial,sans-serif;">' .
            '<div style="font-size:11px;font-weight:700;letter-spacing:0.06em;text-transform:uppercase;color:#2798E8;margin-bottom:6px;">' .
            escape_html($calloutLabel) .
            '</div>' .
            '<div style="font-size:14px;line-height:1.6;color:#343A40;">' .
            $calloutHtml .
            '</div>' .
            '</td></tr></table>';
    }

    $ctaBlock = '';
    if (!empty($ctaHref) && !empty($ctaLabel)) {
        $ctaBlock = '<table role="presentation" cellpadding="0" cellspacing="0" style="margin-top:24px;">' .
            '<tr><td align="center" bgcolor="#2798E8" style="border-radius:999px;">' .
            '<a href="' . escape_html($ctaHref) . '" style="display:inline-block;padding:12px 26px;font-family:\'Segoe UI\',Arial,sans-serif;font-size:14px;font-weight:700;color:#FFFFFF;text-decoration:none;border-radius:999px;">' .
            escape_html($ctaLabel) .
            '</a></td></tr></table>';
    }

    return '<!DOCTYPE html>' .
        '<html lang="en"><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width,initial-scale=1.0"></head>' .
        '<body style="margin:0;padding:0;background-color:#F5F7FA;-webkit-font-smoothing:antialiased;">' .
        '<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background-color:#F5F7FA;padding:28px 14px;">' .
        '<tr><td align="center">' .
        '<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:600px;background-color:#FFFFFF;border:1px solid #E2E8F0;border-radius:16px;overflow:hidden;box-shadow:0 10px 30px rgba(48,40,91,0.08);">' .
        '<tr><td style="height:5px;background-color:#2798E8;font-size:0;line-height:0;">&nbsp;</td></tr>' .
        '<tr><td style="background-color:#30285B;padding:24px 28px;">' .
        '<table role="presentation" width="100%" cellpadding="0" cellspacing="0"><tr>' .
        '<td align="left" style="font-family:\'Segoe UI\',Arial,sans-serif;">' .
        '<div style="font-size:19px;font-weight:800;letter-spacing:0.04em;color:#FFFFFF;">BLUE WATERS <span style="color:#2798E8;">LAUNDRY</span></div>' .
        '<div style="font-size:12px;color:#CBD5E1;margin-top:3px;">Customer Care &amp; Service Desk</div>' .
        '</td>' .
        '<td align="right" valign="middle">' .
        '<span style="display:inline-block;padding:5px 12px;background-color:#2798E8;border-radius:999px;font-family:\'Segoe UI\',Arial,sans-serif;font-size:11px;font-weight:700;letter-spacing:0.06em;text-transform:uppercase;color:#FFFFFF;">' .
        $badge .
        '</span></td></tr></table>' .
        '</td></tr>' .
        '<tr><td style="padding:28px 28px 24px;font-family:\'Segoe UI\',Arial,sans-serif;">' .
        '<h1 style="margin:0 0 8px;font-size:22px;font-weight:700;line-height:1.25;color:#30285B;">' . $title . '</h1>' .
        '<p style="margin:0;font-size:14px;line-height:1.6;color:#475569;">' . $intro . '</p>' .
        $tableBlock .
        $calloutBlock .
        $ctaBlock .
        '</td></tr>' .
        '<tr><td style="background-color:#F8FAFC;border-top:1px solid #E2E8F0;padding:16px 28px;font-family:\'Segoe UI\',Arial,sans-serif;font-size:12px;line-height:1.5;color:#64748B;">' .
        '<strong style="color:#30285B;">Blue Waters Laundry</strong> &bull; Received ' . escape_html($timestamp) .
        '</td></tr>' .
        '</table>' .
        '</td></tr></table></body></html>';
}

/**
 * Generates plain-text email fallback content.
 */
function render_plain_text_email($title, $intro, $plainRows, $noteLabel = '', $noteValue = '') {
    $lines = array('BLUE WATERS LAUNDRY', $title, '', $intro, '');
    foreach ($plainRows as $label => $value) {
        $lines[] = $label . ': ' . $value;
    }
    if (!empty($noteLabel) && !empty($noteValue)) {
        $lines[] = '';
        $lines[] = $noteLabel . ':';
        $lines[] = $noteValue;
    }
    return implode("\n", $lines);
}

// Process POST form submissions
if ($_SERVER["REQUEST_METHOD"] == "POST") {
    // Handle pickup / booking / contact / enquiry forms
    if (isset($_POST["first_name"]) || isset($_POST["name"]) || isset($_POST["full_name"])) {

        // Determine Form Type and Subject
        $form_type = isset($_POST['form_type']) ? $_POST['form_type'] : 'pickup';
        $email_subject = 'New Contact Form Submission';
        $message_label = 'Address';

        if ($form_type === 'enquiry') {
            $email_subject = 'New Course Enquiry';
            $message_label = 'Message / Query';
        } elseif ($form_type === 'handbook_enquiry') {
            $email_subject = 'New Handbook Enquiry';
            $message_label = 'Message / Query';
        } elseif ($form_type === 'franchise_enquiry') {
            $email_subject = 'New Franchise Lead';
            $message_label = 'City of Interest';
        } elseif ($form_type === 'quick_enquiry') {
            $email_subject = 'New Quick Info Request';
            $message_label = 'Additional Details';
        } elseif ($form_type === 'contact') {
            $email_subject = 'New Contact Form Submission';
            $message_label = 'Message';
        } else {
            $email_subject = 'New Pickup Request';
            $message_label = 'Pickup Address';
        }

        // Validate name ("full_name", "name", or "first_name"/"last_name")
        if (isset($_POST["full_name"])) {
            if (empty(trim($_POST["full_name"]))) {
                $first_name_err = "Please enter your full name.";
            } else {
                $first_name = trim($_POST["full_name"]);
                $last_name = "";
            }
        } elseif (isset($_POST["name"])) {
            if (empty(trim($_POST["name"]))) {
                $first_name_err = "Please enter your name.";
            } else {
                $first_name = trim($_POST["name"]);
                $last_name = "";
            }
        } else {
            if (empty(trim($_POST["first_name"]))) {
                $first_name_err = "Please enter your first name.";
            } else {
                $first_name = trim($_POST["first_name"]);
            }

            if (empty(trim($_POST["last_name"]))) {
                $last_name_err = "Please enter your last name.";
            } else {
                $last_name = trim($_POST["last_name"]);
            }
        }

        // Validate email (skip for quick enquiries if not present)
        if (isset($_POST["email"])) {
            if (empty(trim($_POST["email"]))) {
                $email_err = "Please enter your email address.";
            } else if (!filter_var(trim($_POST["email"]), FILTER_VALIDATE_EMAIL)) {
                $email_err = "Please enter a valid email address.";
            } else {
                $email = trim($_POST["email"]);
            }
        } else {
            $email = "Not provided";
        }

        // Validate phone / mobile_number
        $raw_phone = isset($_POST["mobile_number"]) ? $_POST["mobile_number"] : (isset($_POST["phone"]) ? $_POST["phone"] : "");
        if (empty(trim($raw_phone))) {
            $phone_err = "Please enter your mobile number.";
        } else {
            $phone = trim($raw_phone);
        }

        // Validate address / pickup_address / message / city
        if (isset($_POST["pickup_address"])) {
            if (empty(trim($_POST["pickup_address"]))) {
                $address_err = "Please enter your complete pickup address.";
            } else {
                $address = trim($_POST["pickup_address"]);
            }
        } elseif (isset($_POST["message"])) {
            if (empty(trim($_POST["message"]))) {
                $address_err = "Please enter your message.";
            } else {
                $address = trim($_POST["message"]);
            }
        } elseif (isset($_POST["city"])) {
            $address = trim($_POST["city"]);
        } elseif (isset($_POST["address"])) {
            $address = trim($_POST["address"]);
        } elseif ($form_type === 'quick_enquiry') {
            $address = "Quick Enquiry";
        } else {
            $address_err = "Please provide details.";
        }

        // Validate contact subject when submitted from contact.html
        $is_contact_payload = $form_type === 'contact' || isset($_POST["subject"]);
        if ($is_contact_payload) {
            if (empty(trim($_POST["subject"] ?? ""))) {
                $subject_err = "Please enter a subject.";
            } else {
                $subject_line = trim($_POST["subject"]);
                $email_subject = 'New Contact Inquiry: ' . $subject_line;
            }
        }

        // Validate extended booking fields when sent from booking.html
        $is_booking_payload = isset($_POST["pickup_address"]) || isset($_POST["area_city"]) || isset($_POST["pin_code"]);
        if ($is_booking_payload) {
            if (empty(trim($_POST["area_city"] ?? ""))) {
                $area_city_err = "Please enter your area and city.";
            } else {
                $area_city = trim($_POST["area_city"]);
            }

            $raw_pin = trim($_POST["pin_code"] ?? "");
            if (empty($raw_pin) || !preg_match('/^[0-9]{6}$/', $raw_pin)) {
                $pin_code_err = "Please enter a valid 6-digit PIN code.";
            } else {
                $pin_code = $raw_pin;
            }

            if (empty(trim($_POST["pickup_date"] ?? ""))) {
                $pickup_date_err = "Please select a preferred pickup date.";
            } else {
                $pickup_date = trim($_POST["pickup_date"]);
            }

            if (empty(trim($_POST["pickup_time"] ?? ""))) {
                $pickup_time_err = "Please select a preferred pickup time.";
            } else {
                $pickup_time = trim($_POST["pickup_time"]);
            }

            if (isset($_POST["services"]) && is_array($_POST["services"])) {
                $cleaned_services = array_filter(array_map('trim', $_POST["services"]), function ($item) {
                    return $item !== "";
                });
                $services_list = !empty($cleaned_services) ? implode(", ", $cleaned_services) : "Not specified";
            } else {
                $services_list = "Not specified";
            }

            $additional_instructions = trim($_POST["additional_instructions"] ?? "");
        }

        $has_errors = !empty($first_name_err) || !empty($last_name_err) || !empty($email_err) ||
            !empty($phone_err) || !empty($address_err) || !empty($area_city_err) ||
            !empty($pin_code_err) || !empty($pickup_date_err) || !empty($pickup_time_err) ||
            !empty($subject_err);

        // If no validation errors, send the email
        if (!$has_errors) {
            try {
                $full_sender_name = trim($first_name . ' ' . $last_name);
                $hasValidEmail = !empty($email) && filter_var($email, FILTER_VALIDATE_EMAIL);
                configure_mailer($mail, $hasValidEmail ? $email : '', $hasValidEmail ? $full_sender_name : '');

                $mail->isHTML(true);
                if ($is_booking_payload) {
                    $mail->Subject = 'New Pickup Request: ' . $full_sender_name . ' — Blue Waters Laundry';
                } elseif ($is_contact_payload) {
                    $mail->Subject = 'New Contact Inquiry: ' . $subject_line . ' — Blue Waters Laundry';
                } else {
                    $mail->Subject = $email_subject . ' — Blue Waters Laundry';
                }

                $display_form_type = ucfirst(str_replace('_', ' ', $form_type));
                if ($form_type === 'quick_enquiry') {
                    $display_form_type = "Quick Course Enquiry";
                }

                $phoneHref = 'tel:' . preg_replace('/[^0-9+]/', '', $phone);
                $phoneHtml = '<a href="' . escape_html($phoneHref) . '" style="color:#2798E8;text-decoration:none;">' .
                    escape_html($phone) . '</a>';
                $emailHtml = $hasValidEmail
                    ? '<a href="mailto:' . escape_html($email) . '" style="color:#2798E8;text-decoration:none;">' .
                        escape_html($email) . '</a>'
                    : '<span style="color:#64748B;">Not provided</span>';

                $rows = array(
                    array('label' => 'Customer Name', 'valueHtml' => escape_html($full_sender_name)),
                    array('label' => 'Phone', 'valueHtml' => $phoneHtml),
                    array('label' => 'Email', 'valueHtml' => $emailHtml),
                );
                $plainRows = array(
                    'Customer Name' => $full_sender_name,
                    'Phone' => $phone,
                    'Email' => $hasValidEmail ? $email : 'Not provided',
                );

                $calloutLabel = '';
                $calloutHtml = '';
                $plainNoteLabel = '';
                $plainNoteValue = '';

                if ($is_booking_payload) {
                    $badge = 'PICKUP REQUEST';
                    $headingTitle = 'New Laundry Pickup Request';
                    $introText = 'A customer has requested a laundry pickup via the Bluewaters booking form.';
                    $formattedDate = format_date_display($pickup_date);
                    $formattedTime = format_time_display($pickup_time);
                    $servicePillsHtml = build_service_pills($_POST["services"] ?? array());

                    $rows[] = array('label' => 'Pickup Address', 'valueHtml' => nl2br(escape_html($address)));
                    $rows[] = array('label' => 'Area / City', 'valueHtml' => escape_html($area_city));
                    $rows[] = array('label' => 'PIN Code', 'valueHtml' => escape_html($pin_code));
                    $rows[] = array('label' => 'Preferred Date', 'valueHtml' => escape_html($formattedDate));
                    $rows[] = array('label' => 'Preferred Time', 'valueHtml' => escape_html($formattedTime));
                    $rows[] = array('label' => 'Services Required', 'valueHtml' => $servicePillsHtml);
                    $rows[] = array('label' => 'Source', 'valueHtml' => 'Website Book Pickup Form');

                    $plainRows['Pickup Address'] = $address;
                    $plainRows['Area / City'] = $area_city;
                    $plainRows['PIN Code'] = $pin_code;
                    $plainRows['Preferred Date'] = $formattedDate;
                    $plainRows['Preferred Time'] = $formattedTime;
                    $plainRows['Services Required'] = $services_list;
                    $plainRows['Source'] = 'Website Book Pickup Form';

                    if (!empty($additional_instructions)) {
                        $calloutLabel = 'Additional Instructions';
                        $calloutHtml = nl2br(escape_html($additional_instructions));
                        $plainNoteLabel = 'Additional Instructions';
                        $plainNoteValue = $additional_instructions;
                    }
                    $ctaHref = $hasValidEmail
                        ? ('mailto:' . $email . '?subject=' . rawurlencode('Your Blue Waters Laundry Pickup Request'))
                        : $phoneHref;
                    $ctaLabel = $hasValidEmail ? 'Email Customer' : 'Call Customer';
                } elseif ($is_contact_payload) {
                    $badge = 'CONTACT INQUIRY';
                    $headingTitle = 'New Contact Message';
                    $introText = 'A visitor sent a message from the Bluewaters Contact Us page.';
                    $rows[] = array('label' => 'Subject', 'valueHtml' => escape_html($subject_line));
                    $rows[] = array('label' => 'Source', 'valueHtml' => 'Website Contact Us Form');
                    $plainRows['Subject'] = $subject_line;
                    $plainRows['Source'] = 'Website Contact Us Form';
                    $calloutLabel = 'Message';
                    $calloutHtml = nl2br(escape_html($address));
                    $plainNoteLabel = 'Message';
                    $plainNoteValue = $address;
                    $ctaHref = $hasValidEmail ? ('mailto:' . $email . '?subject=' . rawurlencode('Re: ' . $subject_line)) : $phoneHref;
                    $ctaLabel = $hasValidEmail ? 'Reply via Email' : 'Call Customer';
                } else {
                    $badge = strtoupper($display_form_type);
                    $headingTitle = 'New Website Submission';
                    $introText = 'You have received a new inquiry from ' . $full_sender_name . '.';
                    $calloutLabel = $message_label;
                    $calloutHtml = nl2br(escape_html($address));
                    $plainNoteLabel = $message_label;
                    $plainNoteValue = $address;
                    $ctaHref = $hasValidEmail ? ('mailto:' . $email) : $phoneHref;
                    $ctaLabel = $hasValidEmail ? 'Reply via Email' : 'Call Sender';
                }

                $mail->Body = render_bluewaters_email(array(
                    'badge' => $badge,
                    'title' => $headingTitle,
                    'intro' => $introText,
                    'rows' => $rows,
                    'calloutLabel' => $calloutLabel,
                    'calloutHtml' => $calloutHtml,
                    'ctaHref' => $ctaHref,
                    'ctaLabel' => $ctaLabel,
                ));
                $mail->AltBody = render_plain_text_email($headingTitle, $introText, $plainRows, $plainNoteLabel, $plainNoteValue);

                // Send email
                if ($mail->send()) {
                    $response['status'] = 'success';
                    if ($is_booking_payload) {
                        $response['message'] = 'Your pickup request has been submitted! Our team will contact you shortly.';
                    } elseif ($is_contact_payload) {
                        $response['message'] = 'Your message has been sent! Our team will get back to you shortly.';
                    } else {
                        $response['message'] = 'Your message has been sent successfully!';
                    }
                } else {
                    $response['status'] = 'error';
                    $response['message'] = 'Mailer Error: ' . $mail->ErrorInfo;
                }
            } catch (Exception $e) {
                $response['status'] = 'error';
                $response['message'] = 'Something went wrong. Please try again later. Mailer Error: ' . $mail->ErrorInfo;
            }
        } else {
            // If validation errors, send back error messages
            $response['status'] = 'error';
            $response['message'] = 'Please check and complete all required fields before submitting.';
            $response['errors'] = array(
                'first_name' => $first_name_err,
                'last_name' => $last_name_err,
                'email' => $email_err,
                'phone' => $phone_err,
                'subject' => $subject_err,
                'address' => $address_err,
                'area_city' => $area_city_err,
                'pin_code' => $pin_code_err,
                'pickup_date' => $pickup_date_err,
                'pickup_time' => $pickup_time_err,
            );
        }
    } elseif (isset($_POST["subscribe_email"])) {
        // Validate subscribe email
        if (empty(trim($_POST["subscribe_email"]))) {
            $subscribe_email_err = "Please enter your email.";
        } else if (!filter_var(trim($_POST["subscribe_email"]), FILTER_VALIDATE_EMAIL)) {
            $subscribe_email_err = "Please enter a valid email address.";
        } else {
            $subscribe_email = trim($_POST["subscribe_email"]);
        }

        // If no validation errors, send the subscribe email
        if (empty($subscribe_email_err)) {
            try {
                configure_mailer($mail, $subscribe_email);

                // Content for subscription
                $mail->isHTML(true);
                $mail->Subject = 'New Newsletter Subscriber — Blue Waters Laundry';
                $subscriberLink = '<a href="mailto:' . escape_html($subscribe_email) . '" style="color:#2798E8;text-decoration:none;font-weight:700;">' .
                    escape_html($subscribe_email) . '</a>';
                $subTitle = 'New Newsletter Subscriber';
                $subIntro = 'Someone subscribed for Bluewaters updates via the website footer newsletter form.';

                $mail->Body = render_bluewaters_email(array(
                    'badge' => 'NEWSLETTER',
                    'title' => $subTitle,
                    'intro' => $subIntro,
                    'rows' => array(
                        array('label' => 'Subscriber Email', 'valueHtml' => $subscriberLink),
                        array('label' => 'Source', 'valueHtml' => 'Website Footer Newsletter Form'),
                    ),
                    'ctaHref' => 'mailto:' . $subscribe_email,
                    'ctaLabel' => 'Email Subscriber',
                ));
                $mail->AltBody = render_plain_text_email($subTitle, $subIntro, array(
                    'Subscriber Email' => $subscribe_email,
                    'Source' => 'Website Footer Newsletter Form',
                ));

                // Send email
                if ($mail->send()) {
                    $response['status'] = 'success';
                    $response['message'] = 'You have successfully subscribed!';
                } else {
                    $response['status'] = 'error';
                    $response['message'] = 'Mailer Error: ' . $mail->ErrorInfo;
                }
            } catch (Exception $e) {
                $response['status'] = 'error';
                $response['message'] = 'Something went wrong. Please try again later. Mailer Error: ' . $mail->ErrorInfo;
            }
        } else {
            // If validation errors, send back error messages
            $response['status'] = 'error';
            $response['message'] = 'Please fix the following errors:';
            $response['errors'] = array(
                'subscribe_email' => $subscribe_email_err,
            );
        }
    } else {
        $response['status'] = 'error';
        $response['message'] = 'Invalid form submission.';
    }

    // Return the response in JSON format
    echo json_encode($response);
}
?>