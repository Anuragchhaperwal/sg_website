CREATE TABLE IF NOT EXISTS blog_posts (
  id INT UNSIGNED NOT NULL AUTO_INCREMENT,
  title VARCHAR(180) NOT NULL,
  slug VARCHAR(160) NOT NULL,
  excerpt VARCHAR(500) NOT NULL,
  content_html MEDIUMTEXT NOT NULL,
  cover_image_url TEXT NULL,
  author VARCHAR(120) NOT NULL DEFAULT 'Samdani Marble Group',
  status ENUM('draft', 'published') NOT NULL DEFAULT 'draft',
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
    ON UPDATE CURRENT_TIMESTAMP,
  published_at DATETIME NULL DEFAULT NULL,
  PRIMARY KEY (id),
  UNIQUE KEY blog_posts_slug_unique (slug),
  KEY blog_posts_status_published_at_idx (status, published_at)
) ENGINE=InnoDB
  DEFAULT CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS site_page_content (
  page_key VARCHAR(64) NOT NULL,
  title VARCHAR(180) NOT NULL,
  heading VARCHAR(180) NOT NULL,
  about_heading VARCHAR(180) NULL,
  about_subtitle VARCHAR(500) NULL,
  contact_heading VARCHAR(180) NULL,
  contact_subtitle VARCHAR(500) NULL,
  footer_title VARCHAR(180) NULL,
  footer_subtitle VARCHAR(500) NULL,
  updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
    ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (page_key)
) ENGINE=InnoDB
  DEFAULT CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;
