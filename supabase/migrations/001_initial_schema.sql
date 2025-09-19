-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Create profiles table
CREATE TABLE profiles (
  id UUID REFERENCES auth.users(id) ON DELETE CASCADE PRIMARY KEY,
  email TEXT UNIQUE NOT NULL,
  name TEXT NOT NULL,
  avatar_url TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  preferences JSONB DEFAULT '{}'
);

-- Create folders table
CREATE TABLE folders (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  name TEXT NOT NULL,
  description TEXT,
  user_id UUID REFERENCES profiles(id) ON DELETE CASCADE NOT NULL,
  parent_id UUID REFERENCES folders(id) ON DELETE CASCADE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create diagrams table
CREATE TABLE diagrams (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  title TEXT NOT NULL,
  content TEXT NOT NULL,
  type TEXT NOT NULL CHECK (type IN ('flowchart', 'sequence', 'class', 'state', 'er', 'gantt', 'pie', 'journey', 'gitgraph')),
  user_id UUID REFERENCES profiles(id) ON DELETE CASCADE NOT NULL,
  folder_id UUID REFERENCES folders(id) ON DELETE SET NULL,
  is_public BOOLEAN DEFAULT FALSE,
  tags TEXT[] DEFAULT '{}',
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  version INTEGER DEFAULT 1
);

-- Create collaborations table
CREATE TABLE collaborations (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  diagram_id UUID REFERENCES diagrams(id) ON DELETE CASCADE NOT NULL,
  user_id UUID REFERENCES profiles(id) ON DELETE CASCADE NOT NULL,
  role TEXT NOT NULL CHECK (role IN ('viewer', 'editor', 'owner')),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  UNIQUE(diagram_id, user_id)
);

-- Create templates table
CREATE TABLE templates (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  title TEXT NOT NULL,
  description TEXT,
  content TEXT NOT NULL,
  type TEXT NOT NULL CHECK (type IN ('flowchart', 'sequence', 'class', 'state', 'er', 'gantt', 'pie', 'journey', 'gitgraph')),
  category TEXT NOT NULL,
  tags TEXT[] DEFAULT '{}',
  is_featured BOOLEAN DEFAULT FALSE,
  created_by UUID REFERENCES profiles(id) ON DELETE CASCADE NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create shares table
CREATE TABLE shares (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  diagram_id UUID REFERENCES diagrams(id) ON DELETE CASCADE NOT NULL,
  share_token TEXT UNIQUE NOT NULL,
  expires_at TIMESTAMP WITH TIME ZONE,
  password TEXT,
  allow_comments BOOLEAN DEFAULT TRUE,
  allow_download BOOLEAN DEFAULT TRUE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create indexes for better performance
CREATE INDEX idx_diagrams_user_id ON diagrams(user_id);
CREATE INDEX idx_diagrams_folder_id ON diagrams(folder_id);
CREATE INDEX idx_diagrams_created_at ON diagrams(created_at DESC);
CREATE INDEX idx_diagrams_updated_at ON diagrams(updated_at DESC);
CREATE INDEX idx_diagrams_is_public ON diagrams(is_public);
CREATE INDEX idx_diagrams_tags ON diagrams USING GIN(tags);

CREATE INDEX idx_folders_user_id ON folders(user_id);
CREATE INDEX idx_folders_parent_id ON folders(parent_id);

CREATE INDEX idx_collaborations_diagram_id ON collaborations(diagram_id);
CREATE INDEX idx_collaborations_user_id ON collaborations(user_id);

CREATE INDEX idx_templates_category ON templates(category);
CREATE INDEX idx_templates_is_featured ON templates(is_featured);
CREATE INDEX idx_templates_tags ON templates USING GIN(tags);

CREATE INDEX idx_shares_share_token ON shares(share_token);
CREATE INDEX idx_shares_diagram_id ON shares(diagram_id);

-- Create updated_at trigger function
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ language 'plpgsql';

-- Create triggers for updated_at
CREATE TRIGGER update_profiles_updated_at BEFORE UPDATE ON profiles
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_folders_updated_at BEFORE UPDATE ON folders
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_diagrams_updated_at BEFORE UPDATE ON diagrams
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_collaborations_updated_at BEFORE UPDATE ON collaborations
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_templates_updated_at BEFORE UPDATE ON templates
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_shares_updated_at BEFORE UPDATE ON shares
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- Enable Row Level Security
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE folders ENABLE ROW LEVEL SECURITY;
ALTER TABLE diagrams ENABLE ROW LEVEL SECURITY;
ALTER TABLE collaborations ENABLE ROW LEVEL SECURITY;
ALTER TABLE templates ENABLE ROW LEVEL SECURITY;
ALTER TABLE shares ENABLE ROW LEVEL SECURITY;

-- Create RLS policies

-- Profiles policies
CREATE POLICY "Users can view their own profile" ON profiles
  FOR SELECT USING (auth.uid() = id);

CREATE POLICY "Users can update their own profile" ON profiles
  FOR UPDATE USING (auth.uid() = id);

CREATE POLICY "Users can insert their own profile" ON profiles
  FOR INSERT WITH CHECK (auth.uid() = id);

-- Folders policies
CREATE POLICY "Users can view their own folders" ON folders
  FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can create their own folders" ON folders
  FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own folders" ON folders
  FOR UPDATE USING (auth.uid() = user_id);

CREATE POLICY "Users can delete their own folders" ON folders
  FOR DELETE USING (auth.uid() = user_id);

-- Diagrams policies
CREATE POLICY "Users can view their own diagrams" ON diagrams
  FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can view public diagrams" ON diagrams
  FOR SELECT USING (is_public = true);

CREATE POLICY "Users can view diagrams they collaborate on" ON diagrams
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM collaborations 
      WHERE collaborations.diagram_id = diagrams.id 
      AND collaborations.user_id = auth.uid()
    )
  );

CREATE POLICY "Users can create their own diagrams" ON diagrams
  FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own diagrams" ON diagrams
  FOR UPDATE USING (auth.uid() = user_id);

CREATE POLICY "Collaborators can update diagrams" ON diagrams
  FOR UPDATE USING (
    EXISTS (
      SELECT 1 FROM collaborations 
      WHERE collaborations.diagram_id = diagrams.id 
      AND collaborations.user_id = auth.uid()
      AND collaborations.role IN ('editor', 'owner')
    )
  );

CREATE POLICY "Users can delete their own diagrams" ON diagrams
  FOR DELETE USING (auth.uid() = user_id);

-- Collaborations policies
CREATE POLICY "Users can view collaborations for their diagrams" ON collaborations
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM diagrams 
      WHERE diagrams.id = collaborations.diagram_id 
      AND diagrams.user_id = auth.uid()
    )
  );

CREATE POLICY "Users can view their own collaborations" ON collaborations
  FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Diagram owners can manage collaborations" ON collaborations
  FOR ALL USING (
    EXISTS (
      SELECT 1 FROM diagrams 
      WHERE diagrams.id = collaborations.diagram_id 
      AND diagrams.user_id = auth.uid()
    )
  );

-- Templates policies
CREATE POLICY "Anyone can view templates" ON templates
  FOR SELECT USING (true);

CREATE POLICY "Users can create templates" ON templates
  FOR INSERT WITH CHECK (auth.uid() = created_by);

CREATE POLICY "Users can update their own templates" ON templates
  FOR UPDATE USING (auth.uid() = created_by);

CREATE POLICY "Users can delete their own templates" ON templates
  FOR DELETE USING (auth.uid() = created_by);

-- Shares policies
CREATE POLICY "Users can view shares for their diagrams" ON shares
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM diagrams 
      WHERE diagrams.id = shares.diagram_id 
      AND diagrams.user_id = auth.uid()
    )
  );

CREATE POLICY "Users can create shares for their diagrams" ON shares
  FOR INSERT WITH CHECK (
    EXISTS (
      SELECT 1 FROM diagrams 
      WHERE diagrams.id = shares.diagram_id 
      AND diagrams.user_id = auth.uid()
    )
  );

CREATE POLICY "Users can update shares for their diagrams" ON shares
  FOR UPDATE USING (
    EXISTS (
      SELECT 1 FROM diagrams 
      WHERE diagrams.id = shares.diagram_id 
      AND diagrams.user_id = auth.uid()
    )
  );

CREATE POLICY "Users can delete shares for their diagrams" ON shares
  FOR DELETE USING (
    EXISTS (
      SELECT 1 FROM diagrams 
      WHERE diagrams.id = shares.diagram_id 
      AND diagrams.user_id = auth.uid()
    )
  );

-- Function to handle new user registration
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO public.profiles (id, email, name)
  VALUES (
    NEW.id,
    NEW.email,
    COALESCE(NEW.raw_user_meta_data->>'name', split_part(NEW.email, '@', 1))
  );
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Trigger for new user registration
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- Grant permissions to authenticated users
GRANT ALL ON profiles TO authenticated;
GRANT ALL ON folders TO authenticated;
GRANT ALL ON diagrams TO authenticated;
GRANT ALL ON collaborations TO authenticated;
GRANT ALL ON templates TO authenticated;
GRANT ALL ON shares TO authenticated;

-- Grant permissions to anonymous users for public content
GRANT SELECT ON templates TO anon;
GRANT SELECT ON diagrams TO anon;
GRANT SELECT ON shares TO anon;