import { describe, expect, it } from '@jest/globals';

import { getPRDProcessor } from './prd';

describe('getPRDProcessor', () => {
  it('returns the same processor instance on every call', () => {
    const first = getPRDProcessor();
    const second = getPRDProcessor();

    expect(first).toBe(second);
  });

  describe('createDocument', () => {
    it('creates a document in the draft state', () => {
      const processor = getPRDProcessor();

      const doc = processor.createDocument('Draft Title', 'body');

      expect(doc.title).toBe('Draft Title');
      expect(doc.content).toBe('body');
      expect(doc.status).toBe('draft');
    });

    it('generates an id for the document', () => {
      const processor = getPRDProcessor();

      const doc = processor.createDocument('Titled', 'body');

      expect(doc.id.length).toBeGreaterThan(0);
    });

    it('stamps the document with creation and update timestamps', () => {
      const processor = getPRDProcessor();

      const doc = processor.createDocument('Titled', 'body');

      expect(typeof doc.createdAt).toBe('number');
      expect(typeof doc.updatedAt).toBe('number');
    });

    it('parses a level two heading as a goal section', () => {
      const processor = getPRDProcessor();

      const doc = processor.createDocument('Titled', '## Build the thing');

      expect(doc.sections).toHaveLength(1);
      expect(doc.sections[0].type).toBe('goal');
      expect(doc.sections[0].content).toBe('Build the thing');
    });

    it('parses a level three heading as a requirement section', () => {
      const processor = getPRDProcessor();

      const doc = processor.createDocument('Titled', '### Users can log in');

      expect(doc.sections[0].type).toBe('requirement');
      expect(doc.sections[0].content).toBe('Users can log in');
      expect(doc.sections[0].priority).toBe('medium');
    });

    it('appends bullet points to the preceding section', () => {
      const processor = getPRDProcessor();

      const doc = processor.createDocument('Titled', '## Build the thing\n- first detail\n- second detail');

      expect(doc.sections[0].content).toBe('Build the thing\nfirst detail\nsecond detail');
    });

    it('ignores bullet points that have no preceding section', () => {
      const processor = getPRDProcessor();

      const doc = processor.createDocument('Titled', '- orphan bullet\n## Build the thing');

      expect(doc.sections).toHaveLength(1);
      expect(doc.sections[0].content).toBe('Build the thing');
    });

    it('produces one section per heading', () => {
      const processor = getPRDProcessor();

      const doc = processor.createDocument('Titled', '## Goal\n### Requirement\n## Another goal');

      expect(doc.sections).toHaveLength(3);
    });

    it('produces no sections for content without headings', () => {
      const processor = getPRDProcessor();

      const doc = processor.createDocument('Titled', 'just some prose');

      expect(doc.sections).toEqual([]);
    });
  });

  describe('getDocument', () => {
    it('finds a document by its id', () => {
      const processor = getPRDProcessor();
      const doc = processor.createDocument('Findable', 'body');

      expect(processor.getDocument(doc.id)?.title).toBe('Findable');
    });

    it('returns undefined for an unknown id', () => {
      const processor = getPRDProcessor();

      expect(processor.getDocument('does-not-exist')).toBeUndefined();
    });
  });

  describe('getCurrentDocument', () => {
    it('returns the most recently created document', () => {
      const processor = getPRDProcessor();
      const doc = processor.createDocument('Most Recent', 'body');

      expect(processor.getCurrentDocument()?.id).toBe(doc.id);
    });
  });

  describe('listDocuments', () => {
    it('includes every created document', () => {
      const processor = getPRDProcessor();
      const doc = processor.createDocument('Listed', 'body');

      expect(processor.listDocuments().map((d) => d.id)).toContain(doc.id);
    });
  });

  describe('extractRequirements', () => {
    it('returns only the requirement sections', () => {
      const processor = getPRDProcessor();
      const doc = processor.createDocument('Titled', '## A goal\n### A requirement\n### Another requirement');

      const requirements = processor.extractRequirements(doc.id);

      expect(requirements).toHaveLength(2);
      expect(requirements.map((r) => r.description)).toEqual(['A requirement', 'Another requirement']);
    });

    it('marks every requirement as open', () => {
      const processor = getPRDProcessor();
      const doc = processor.createDocument('Titled', '### A requirement');

      expect(processor.extractRequirements(doc.id)[0].status).toBe('open');
    });

    it('links each requirement back to its source section', () => {
      const processor = getPRDProcessor();
      const doc = processor.createDocument('Titled', '### A requirement');

      const requirement = processor.extractRequirements(doc.id)[0];

      expect(requirement.relatedSections).toEqual([doc.sections[0].id]);
    });

    it('returns an empty list for a document without requirements', () => {
      const processor = getPRDProcessor();
      const doc = processor.createDocument('Titled', '## Only a goal');

      expect(processor.extractRequirements(doc.id)).toEqual([]);
    });

    it('returns an empty list for an unknown document', () => {
      const processor = getPRDProcessor();

      expect(processor.extractRequirements('does-not-exist')).toEqual([]);
    });
  });

  describe('archiveDocument', () => {
    it('marks the document as archived', () => {
      const processor = getPRDProcessor();
      const doc = processor.createDocument('Archivable', 'body');

      processor.archiveDocument(doc.id);

      expect(processor.getDocument(doc.id)?.status).toBe('archived');
    });

    it('does nothing for an unknown document', () => {
      const processor = getPRDProcessor();

      expect(() => processor.archiveDocument('does-not-exist')).not.toThrow();
    });
  });
});
